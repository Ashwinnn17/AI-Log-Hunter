"""
Parser service for Windows Event Logs and Sysmon logs.
Detects the log type and normalizes events into a common internal format.
"""
from typing import List, Dict, Any, Optional, Tuple


# ── Sysmon Event IDs ──────────────────────────────────────────
SYSMON_EVENT_IDS = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26}

# ── Windows Security Event IDs ────────────────────────────────
WINDOWS_SECURITY_EVENT_IDS = {
    4624, 4625, 4634, 4647, 4648, 4672, 4688, 4689, 4697, 4698,
    4699, 4700, 4701, 4702, 4719, 4720, 4722, 4723, 4724, 4725,
    4726, 4732, 4733, 4735, 4738, 4740, 4756, 4757, 4767, 4768,
    4769, 4770, 4771, 4776, 4778, 4779, 4797, 4798, 4799, 5140,
    5145, 5156, 5157,
}


def detect_log_type(events: List[Dict[str, Any]]) -> str:
    """
    Detect whether the events are Windows Security logs or Sysmon logs.

    Uses a simple heuristic: inspect the first few events and check
    if their Event IDs fall into the known Sysmon or Windows Security ranges,
    or if the provider name matches known providers.

    Args:
        events: List of raw event dictionaries.

    Returns:
        A string label: "Sysmon", "Windows Security", or "Unknown".
    """
    sysmon_count = 0
    windows_count = 0

    # Sample up to 20 events for detection
    sample = events[:20]

    for event in sample:
        event_id = _extract_event_id(event)
        provider = _extract_provider(event)

        # Check provider name first (most reliable)
        if provider:
            provider_lower = provider.lower()
            if "sysmon" in provider_lower or "microsoft-windows-sysmon" in provider_lower:
                sysmon_count += 5  # Strong signal
                continue
            if "security" in provider_lower or "microsoft-windows-security" in provider_lower:
                windows_count += 5
                continue

        # Fall back to Event ID ranges
        if event_id is not None:
            if event_id in SYSMON_EVENT_IDS:
                sysmon_count += 1
            elif event_id in WINDOWS_SECURITY_EVENT_IDS:
                windows_count += 1

    if sysmon_count > windows_count:
        return "Sysmon"
    elif windows_count > sysmon_count:
        return "Windows Security"
    else:
        return "Unknown"


def normalize_event(raw_event: Dict[str, Any]) -> Dict[str, Optional[str]]:
    """
    Convert a single raw event into the common internal format.
    Fields that are not present in the raw event become None.

    Args:
        raw_event: A single raw event dictionary.

    Returns:
        A normalized event dictionary with a consistent set of keys.
    """
    # Try to find nested event data (some exports wrap event data inside "Event" or "EventData")
    event_data = _extract_event_data(raw_event)
    system_data = _extract_system_data(raw_event)

    return {
        "timestamp":         _coalesce(raw_event, system_data, event_data, keys=["TimeCreated", "timestamp", "Timestamp", "UtcTime", "@timestamp", "time", "SystemTime"]),
        "computer":          _coalesce(raw_event, system_data, event_data, keys=["Computer", "computer", "ComputerName", "hostname", "host"]),
        "provider":          _coalesce(raw_event, system_data, event_data, keys=["Provider", "ProviderName", "provider", "source", "Source", "Channel"]),
        "event_id":          _extract_event_id(raw_event),
        "username":          _coalesce(raw_event, system_data, event_data, keys=["User", "TargetUserName", "SubjectUserName", "username", "UserName", "AccountName"]),
        "process_name":      _coalesce(raw_event, system_data, event_data, keys=["NewProcessName", "Image", "ProcessName", "process_name", "process", "CommandLine"]),
        "parent_process":    _coalesce(raw_event, system_data, event_data, keys=["ParentImage", "ParentProcessName", "parent_process", "ParentCommandLine"]),
        "command_line":      _coalesce(raw_event, system_data, event_data, keys=["CommandLine", "command_line", "ProcessCommandLine", "cmdline"]),
        "image":             _coalesce(raw_event, system_data, event_data, keys=["Image", "image", "ImagePath"]),
        "process_id":        _coalesce(raw_event, system_data, event_data, keys=["ProcessId", "process_id", "ProcessID", "pid"]),
        "parent_process_id": _coalesce(raw_event, system_data, event_data, keys=["ParentProcessId", "parent_process_id", "ParentProcessID", "ppid"]),
        "source_ip":         _coalesce(raw_event, system_data, event_data, keys=["SourceIp", "SourceAddress", "source_ip", "IpAddress", "src_ip"]),
        "destination_ip":    _coalesce(raw_event, system_data, event_data, keys=["DestinationIp", "DestinationAddress", "destination_ip", "dest_ip"]),
        "hash_sha256":       _coalesce(raw_event, system_data, event_data, keys=["SHA256", "sha256", "Hashes", "hash_sha256", "FileHash"]),
        "log_type":          None,  # Will be set by the upload service after detection
    }


def parse_events(raw_data: Any) -> List[Dict[str, Any]]:
    """
    Convert raw parsed JSON into a list of event dictionaries.
    Handles both arrays and single-object JSON inputs, and common wrappers
    like { "Events": [...] } or { "Records": [...] }.

    Args:
        raw_data: The parsed JSON data (could be list or dict).

    Returns:
        A flat list of raw event dictionaries.
    """
    if isinstance(raw_data, list):
        return raw_data

    if isinstance(raw_data, dict):
        # Common wrappers used by Windows Event Log export tools
        for wrapper_key in ["Events", "events", "Records", "records", "data", "Data", "Winlog", "hits"]:
            if wrapper_key in raw_data:
                value = raw_data[wrapper_key]
                if isinstance(value, list):
                    return value
                elif isinstance(value, dict) and "hits" in value:
                    # Elasticsearch-style wrapper: { "hits": { "hits": [...] } }
                    return value["hits"] if isinstance(value["hits"], list) else [value]

        # If the dict itself looks like a single event, wrap it
        return [raw_data]

    return []


# ── Private Helpers ────────────────────────────────────────────

def _extract_event_data(event: Dict[str, Any]) -> Dict[str, Any]:
    """Extract the EventData sub-dictionary if present."""
    if "EventData" in event:
        ed = event["EventData"]
        return ed if isinstance(ed, dict) else {}
    if "eventdata" in event:
        ed = event["eventdata"]
        return ed if isinstance(ed, dict) else {}
    return {}


def _extract_system_data(event: Dict[str, Any]) -> Dict[str, Any]:
    """Extract the System sub-dictionary if present."""
    if "System" in event:
        sd = event["System"]
        return sd if isinstance(sd, dict) else {}
    if "system" in event:
        sd = event["system"]
        return sd if isinstance(sd, dict) else {}
    return {}


def _extract_event_id(event: Dict[str, Any]) -> Optional[int]:
    """
    Try to extract the Event ID from various possible locations.
    Returns an int or None.
    """
    for source in [event, _extract_system_data(event), _extract_event_data(event)]:
        for key in ["EventID", "event_id", "eventId", "EventId", "Id", "id"]:
            if key in source:
                val = source[key]
                # Handle nested EventID (e.g., { "EventID": { "#text": "4688" } })
                if isinstance(val, dict) and "#text" in val:
                    val = val["#text"]
                try:
                    return int(val)
                except (ValueError, TypeError):
                    continue
    return None


def _extract_provider(event: Dict[str, Any]) -> Optional[str]:
    """
    Try to extract the provider / source name.
    """
    system = _extract_system_data(event)
    for source in [event, system]:
        for key in ["Provider", "ProviderName", "provider", "source", "Source", "Channel"]:
            if key in source:
                val = source[key]
                if isinstance(val, dict):
                    # Handle { "Provider": { "@Name": "Microsoft-Windows-Sysmon" } }
                    return val.get("@Name") or val.get("Name") or str(val)
                if isinstance(val, str):
                    return val
    return None


def _coalesce(*dicts: Dict[str, Any], keys: List[str]) -> Optional[str]:
    """
    Search through multiple dictionaries for the first matching key.
    Returns the value as a string, or None if not found.
    """
    for d in dicts:
        if not isinstance(d, dict):
            continue
        for key in keys:
            if key in d:
                val = d[key]
                if val is None:
                    continue
                # Handle nested dict values (e.g. { "TimeCreated": { "#text": "..." } })
                if isinstance(val, dict):
                    inner = val.get("#text") or val.get("@SystemTime") or val.get("value")
                    if inner is not None:
                        return str(inner)
                    continue
                return str(val)
    return None
