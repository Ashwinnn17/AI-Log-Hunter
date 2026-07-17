"""
QueryNormalizer Service.

Translates AI-friendly concepts (e.g. "PowerShell", "failed login") into
the exact values expected by the Elasticsearch index — executable names,
Windows Event IDs, and canonical provider strings.

Unknown values are passed through unchanged without raising exceptions.
"""
from typing import Optional
from app.schemas.ai import AIExtractedFilters


# ---------------------------------------------------------------------------
# Alias tables
# ---------------------------------------------------------------------------

# Maps lowercase aliases -> canonical Windows executable name
_PROCESS_NAME_MAP: dict[str, str] = {
    # PowerShell
    "powershell": "powershell.exe",
    "pwsh": "powershell.exe",

    # Command Prompt
    "command prompt": "cmd.exe",
    "cmd": "cmd.exe",

    # Registry editor / reg tool
    "registry": "reg.exe",
    "reg": "reg.exe",

    # Microsoft Office
    "word": "winword.exe",
    "excel": "excel.exe",

    # Task Scheduler
    "task scheduler": "schtasks.exe",
    "scheduled task": "schtasks.exe",
    "schtasks": "schtasks.exe",

    # Rundll32
    "rundll32": "rundll32.exe",
}

# Maps lowercase concept phrases -> Windows Security Event ID
_CONCEPT_EVENT_ID_MAP: dict[str, int] = {
    "failed login": 4625,
    "failed logon": 4625,
    "login failure": 4625,
    "logon failure": 4625,
    "failed authentication": 4625,

    "successful login": 4624,
    "successful logon": 4624,
    "login success": 4624,
    "logon success": 4624,

    "process creation": 4688,
    "new process": 4688,
    "process launch": 4688,
}

# Maps lowercase aliases -> canonical Elasticsearch provider string
_PROVIDER_MAP: dict[str, str] = {
    "security": "Microsoft-Windows-Security-Auditing",
    "security auditing": "Microsoft-Windows-Security-Auditing",
    "windows security": "Microsoft-Windows-Security-Auditing",
    "microsoft-windows-security-auditing": "Microsoft-Windows-Security-Auditing",

    "sysmon": "Microsoft-Windows-Sysmon",
    "microsoft-windows-sysmon": "Microsoft-Windows-Sysmon",
    "sysmon/operational": "Microsoft-Windows-Sysmon",
}

# Event ID -> default provider when no provider is set by Ollama
_EVENT_ID_DEFAULT_PROVIDER: dict[int, str] = {
    4624: "Microsoft-Windows-Security-Auditing",
    4625: "Microsoft-Windows-Security-Auditing",
    4688: "Microsoft-Windows-Security-Auditing",
}


# ---------------------------------------------------------------------------
# Normalizer
# ---------------------------------------------------------------------------

class QueryNormalizer:
    """
    Normalizes AI-extracted filter values into Elasticsearch-ready equivalents.
    All lookups are case-insensitive and whitespace-tolerant.
    Unknown values are left unchanged.
    """

    # ------------------------------------------------------------------
    # Public entry point
    # ------------------------------------------------------------------

    def normalize(self, filters: AIExtractedFilters) -> AIExtractedFilters:
        """
        Accept a validated AIExtractedFilters object and return a new one
        with all values normalized for Elasticsearch querying.
        """
        normalized_process = self._normalize_process_name(filters.process_name)
        normalized_event_id = self._normalize_event_id(filters.event_id)
        normalized_provider = self._normalize_provider(
            filters.provider, normalized_event_id
        )

        return AIExtractedFilters(
            process_name=normalized_process,
            event_id=normalized_event_id,
            username=filters.username,
            computer=filters.computer,
            provider=normalized_provider,
            time_range=filters.time_range,
        )

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _normalize_process_name(
        self, value: Optional[str]
    ) -> Optional[str]:
        """
        Map aliases such as 'PowerShell', 'cmd', 'word' to their
        canonical .exe names. Case-insensitive. Unknown values pass through.
        """
        if value is None:
            return None

        key = value.strip().lower()
        # Direct alias lookup
        if key in _PROCESS_NAME_MAP:
            return _PROCESS_NAME_MAP[key]

        # Already ends with .exe — accept as-is
        if key.endswith(".exe"):
            return key  # normalise casing to lowercase

        # Unknown — pass through unchanged
        return value.strip()

    def _normalize_event_id(
        self, value: Optional[int]
    ) -> Optional[int]:
        """
        Event IDs are already integers from Pydantic validation.
        This hook exists for future concept → ID mapping if Ollama ever
        returns string concepts instead of integers.
        """
        return value

    def _normalize_provider(
        self,
        value: Optional[str],
        event_id: Optional[int],
    ) -> Optional[str]:
        """
        Map shorthand provider names to canonical Elasticsearch strings.
        If no provider was supplied but an event_id is known, infer
        the default provider for that event ID.
        """
        if value is not None:
            key = value.strip().lower()
            if key in _PROVIDER_MAP:
                return _PROVIDER_MAP[key]
            # Unknown — pass through unchanged
            return value.strip()

        # Infer default provider from event ID when provider is null
        if event_id is not None and event_id in _EVENT_ID_DEFAULT_PROVIDER:
            return _EVENT_ID_DEFAULT_PROVIDER[event_id]

        return None


# Singleton instance — import and use directly
query_normalizer = QueryNormalizer()
