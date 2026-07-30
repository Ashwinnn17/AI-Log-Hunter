"""
IOC Extraction Service.
Deterministically extracts Indicators of Compromise from search event fields
using field inspection and regular expressions.
Does NOT call the LLM — no network calls, zero latency.
"""
import re
import logging
from typing import Optional

from app.schemas.ioc import IOCResponse

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Regex patterns
# ---------------------------------------------------------------------------

# IPv4 address (strict — no leading zeros, max 255 per octet)
_RE_IPV4 = re.compile(
    r'\b(?:(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.){3}'
    r'(?:25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\b'
)

# URL (http/https/ftp)
_RE_URL = re.compile(
    r'\bhttps?://[^\s\'"<>]+|ftp://[^\s\'"<>]+',
    re.IGNORECASE
)

# Domain name — at least one subdomain level, known TLDs, no leading digits
_RE_DOMAIN = re.compile(
    r'\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)'
    r'+(?:com|net|org|io|gov|edu|mil|int|co|uk|de|ru|cn|info|biz|xyz|top|club|online|site)\b',
    re.IGNORECASE
)

# MD5 (32 hex), SHA1 (40 hex), SHA256 (64 hex)
_RE_HASH = re.compile(r'\b[0-9a-fA-F]{64}\b|\b[0-9a-fA-F]{40}\b|\b[0-9a-fA-F]{32}\b')

# Windows registry key starting with a hive
_RE_REGISTRY = re.compile(
    r'\b(?:HKEY_LOCAL_MACHINE|HKEY_CURRENT_USER|HKEY_CLASSES_ROOT|'
    r'HKEY_USERS|HKEY_CURRENT_CONFIG|HKLM|HKCU|HKU|HKCR)'
    r'(?:\\[^\s\'"<>\\/:*?|]+)+',
    re.IGNORECASE
)

# Windows absolute file path: drive letter or UNC
_RE_FILEPATH = re.compile(
    r'(?:[A-Za-z]:\\(?:[^\\\s\'"<>/:*?|]+\\)*[^\\\s\'"<>/:*?|]*\.[a-zA-Z0-9]{1,8}'
    r'|\\\\[^\\\s]+(?:\\[^\\\s]+)+)',
    re.IGNORECASE
)

# Windows executable name (basename only, not a full path)
_RE_EXECUTABLE = re.compile(
    r'\b([a-zA-Z0-9_\-]+\.exe)\b',
    re.IGNORECASE
)

# ---------------------------------------------------------------------------
# Fields inspected per category
# ---------------------------------------------------------------------------

# Fields that may contain free-text worth scanning with all regex patterns
_TEXT_FIELDS = ("command_line", "image")

# Fields whose value is directly the indicator (used for typed extraction)
_PROCESS_FIELDS = ("process_name", "parent_process")
_HASH_FIELDS = ("hash_sha256",)
_PATH_FIELDS = ("image",)
_NETWORK_FIELDS = ("source_ip", "destination_ip")

# ---------------------------------------------------------------------------
# Private helpers
# ---------------------------------------------------------------------------

def _add_unique(target: list[str], values: list[str]) -> None:
    """Append values that are not already present (case-insensitive dedup)."""
    seen_lower = {v.lower() for v in target}
    for v in values:
        v = v.strip()
        if v and v.lower() not in seen_lower:
            target.append(v)
            seen_lower.add(v.lower())


def _extract_executables_from_text(text: str) -> list[str]:
    return _RE_EXECUTABLE.findall(text)


def _extract_ips_from_text(text: str) -> list[str]:
    return _RE_IPV4.findall(text)


def _extract_urls_from_text(text: str) -> list[str]:
    return _RE_URL.findall(text)


def _extract_domains_from_text(text: str, exclude_ips: list[str]) -> list[str]:
    """Extract domains, filtering out anything that's already an IP or part of a URL."""
    raw = _RE_DOMAIN.findall(text)
    excluded = set(exclude_ips)
    return [d for d in raw if d not in excluded]


def _extract_hashes_from_text(text: str) -> list[str]:
    return _RE_HASH.findall(text)


def _extract_registry_from_text(text: str) -> list[str]:
    return _RE_REGISTRY.findall(text)


def _extract_filepaths_from_text(text: str, exclude_executables: list[str]) -> list[str]:
    """Extract Windows file paths, skipping bare executable names."""
    raw = _RE_FILEPATH.findall(text)
    # Filter paths that are just 'X:\file.exe' where file.exe was already caught as executable
    exc_lower = {e.lower() for e in exclude_executables}
    result = []
    for path in raw:
        basename = path.replace("\\", "/").split("/")[-1].lower()
        if basename not in exc_lower:
            result.append(path)
    return result


def _safe_str(value) -> Optional[str]:
    """Return stripped string or None for non-string / empty values."""
    if isinstance(value, str) and value.strip():
        return value.strip()
    return None

# ---------------------------------------------------------------------------
# Public service function
# ---------------------------------------------------------------------------

def extract_iocs(events: list[dict]) -> IOCResponse:
    """
    Extract all IOC categories from a list of search events.

    Extraction order:
      1. Typed fields (process_name, hash_sha256, source_ip, etc.)
      2. Free-text fields (command_line, image) scanned with regex

    Returns an IOCResponse with deduplicated lists per category.
    """
    executables:   list[str] = []
    ip_addresses:  list[str] = []
    domains:       list[str] = []
    urls:          list[str] = []
    hashes:        list[str] = []
    registry_keys: list[str] = []
    file_paths:    list[str] = []

    for event in events:
        # ── 1. Typed fields ──────────────────────────────────────────────────

        # process_name / parent_process → executables
        for field in _PROCESS_FIELDS:
            raw = _safe_str(event.get(field))
            if raw:
                basename = raw.replace("\\", "/").split("/")[-1]
                if _RE_EXECUTABLE.match(basename):
                    _add_unique(executables, [basename])

        # hash_sha256 (and any hash field)
        for field in _HASH_FIELDS:
            raw = _safe_str(event.get(field))
            if raw and _RE_HASH.fullmatch(raw):
                _add_unique(hashes, [raw])

        # source_ip / destination_ip
        for field in _NETWORK_FIELDS:
            raw = _safe_str(event.get(field))
            if raw and _RE_IPV4.fullmatch(raw):
                _add_unique(ip_addresses, [raw])

        # image → file path
        image = _safe_str(event.get("image"))
        if image and _RE_FILEPATH.match(image):
            _add_unique(file_paths, [image])

        # ── 2. Free-text fields ──────────────────────────────────────────────
        for field in _TEXT_FIELDS:
            text = _safe_str(event.get(field))
            if not text:
                continue

            _add_unique(executables,   _extract_executables_from_text(text))
            _add_unique(ip_addresses,  _extract_ips_from_text(text))

            extracted_urls = _extract_urls_from_text(text)
            _add_unique(urls, extracted_urls)

            _add_unique(domains,       _extract_domains_from_text(text, ip_addresses))
            _add_unique(hashes,        _extract_hashes_from_text(text))
            _add_unique(registry_keys, _extract_registry_from_text(text))
            _add_unique(file_paths,    _extract_filepaths_from_text(text, executables))

    total = sum(len(x) for x in (executables, ip_addresses, domains, urls, hashes, registry_keys, file_paths))
    logger.info(
        f"[IOC] Extracted {total} indicator(s) from {len(events)} event(s): "
        f"exe={len(executables)}, ip={len(ip_addresses)}, domain={len(domains)}, "
        f"url={len(urls)}, hash={len(hashes)}, reg={len(registry_keys)}, path={len(file_paths)}"
    )

    return IOCResponse(
        executables=executables,
        ip_addresses=ip_addresses,
        domains=domains,
        urls=urls,
        hashes=hashes,
        registry_keys=registry_keys,
        file_paths=file_paths,
    )
