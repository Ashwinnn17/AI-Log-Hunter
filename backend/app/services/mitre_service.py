"""
MITRE ATT&CK Mapping Service.
Uses deterministic, predefined mappings to identify techniques from search events.
Does NOT call the LLM — zero latency, 100% reproducible.
"""
import logging
from typing import Optional

from app.schemas.mitre import MitreTechnique, MitreResponse

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Mapping tables
# ---------------------------------------------------------------------------

# process_name (lowercase) → technique definition
_PROCESS_MAP: dict[str, dict] = {
    "powershell.exe": {
        "id": "T1059.001",
        "name": "Command and Scripting Interpreter: PowerShell",
        "tactic": "Execution",
        "confidence": "High",
    },
    "pwsh.exe": {
        "id": "T1059.001",
        "name": "Command and Scripting Interpreter: PowerShell",
        "tactic": "Execution",
        "confidence": "High",
    },
    "cmd.exe": {
        "id": "T1059.003",
        "name": "Command and Scripting Interpreter: Windows Command Shell",
        "tactic": "Execution",
        "confidence": "High",
    },
    "reg.exe": {
        "id": "T1112",
        "name": "Modify Registry",
        "tactic": "Defense Evasion",
        "confidence": "High",
    },
    "schtasks.exe": {
        "id": "T1053.005",
        "name": "Scheduled Task/Job: Scheduled Task",
        "tactic": "Persistence",
        "confidence": "High",
    },
    "rundll32.exe": {
        "id": "T1218.011",
        "name": "System Binary Proxy Execution: Rundll32",
        "tactic": "Defense Evasion",
        "confidence": "High",
    },
    "wmic.exe": {
        "id": "T1047",
        "name": "Windows Management Instrumentation",
        "tactic": "Execution",
        "confidence": "High",
    },
    "mshta.exe": {
        "id": "T1218.005",
        "name": "System Binary Proxy Execution: Mshta",
        "tactic": "Defense Evasion",
        "confidence": "High",
    },
    "certutil.exe": {
        "id": "T1140",
        "name": "Deobfuscate/Decode Files or Information",
        "tactic": "Defense Evasion",
        "confidence": "Medium",
    },
    "net.exe": {
        "id": "T1069",
        "name": "Permission Groups Discovery",
        "tactic": "Discovery",
        "confidence": "Medium",
    },
    "whoami.exe": {
        "id": "T1033",
        "name": "System Owner/User Discovery",
        "tactic": "Discovery",
        "confidence": "Medium",
    },
    "tasklist.exe": {
        "id": "T1057",
        "name": "Process Discovery",
        "tactic": "Discovery",
        "confidence": "Medium",
    },
    "netstat.exe": {
        "id": "T1049",
        "name": "System Network Connections Discovery",
        "tactic": "Discovery",
        "confidence": "Medium",
    },
    "ipconfig.exe": {
        "id": "T1016",
        "name": "System Network Configuration Discovery",
        "tactic": "Discovery",
        "confidence": "Medium",
    },
    "mimikatz.exe": {
        "id": "T1003",
        "name": "OS Credential Dumping",
        "tactic": "Credential Access",
        "confidence": "High",
    },
    "procdump.exe": {
        "id": "T1003.001",
        "name": "OS Credential Dumping: LSASS Memory",
        "tactic": "Credential Access",
        "confidence": "High",
    },
}

# event_id (int) → technique definition
_EVENT_ID_MAP: dict[int, dict] = {
    4625: {
        "id": "T1110",
        "name": "Brute Force",
        "tactic": "Credential Access",
        "confidence": "High",
    },
    4624: {
        "id": "T1078",
        "name": "Valid Accounts",
        "tactic": "Defense Evasion",
        "confidence": "Medium",
    },
    4648: {
        "id": "T1078",
        "name": "Valid Accounts",
        "tactic": "Defense Evasion",
        "confidence": "Medium",
    },
    4672: {
        "id": "T1078.002",
        "name": "Valid Accounts: Domain Accounts",
        "tactic": "Privilege Escalation",
        "confidence": "Medium",
    },
    4698: {
        "id": "T1053.005",
        "name": "Scheduled Task/Job: Scheduled Task",
        "tactic": "Persistence",
        "confidence": "High",
    },
    4720: {
        "id": "T1136.001",
        "name": "Create Account: Local Account",
        "tactic": "Persistence",
        "confidence": "High",
    },
    4732: {
        "id": "T1098",
        "name": "Account Manipulation",
        "tactic": "Persistence",
        "confidence": "Medium",
    },
    # Sysmon
    1: {
        "id": "T1059",
        "name": "Command and Scripting Interpreter",
        "tactic": "Execution",
        "confidence": "Low",
    },
    3: {
        "id": "T1071",
        "name": "Application Layer Protocol",
        "tactic": "Command and Control",
        "confidence": "Low",
    },
    11: {
        "id": "T1105",
        "name": "Ingress Tool Transfer",
        "tactic": "Command and Control",
        "confidence": "Low",
    },
    13: {
        "id": "T1112",
        "name": "Modify Registry",
        "tactic": "Defense Evasion",
        "confidence": "Medium",
    },
    22: {
        "id": "T1071.004",
        "name": "Application Layer Protocol: DNS",
        "tactic": "Command and Control",
        "confidence": "Low",
    },
}

# command_line substrings (lowercase) → additional technique
_CMDLINE_MAP: list[tuple[str, dict]] = [
    ("-enc", {
        "id": "T1027",
        "name": "Obfuscated Files or Information",
        "tactic": "Defense Evasion",
        "confidence": "High",
    }),
    ("-encodedcommand", {
        "id": "T1027",
        "name": "Obfuscated Files or Information",
        "tactic": "Defense Evasion",
        "confidence": "High",
    }),
    ("iex", {
        "id": "T1059.001",
        "name": "Command and Scripting Interpreter: PowerShell",
        "tactic": "Execution",
        "confidence": "High",
    }),
    ("invoke-expression", {
        "id": "T1059.001",
        "name": "Command and Scripting Interpreter: PowerShell",
        "tactic": "Execution",
        "confidence": "High",
    }),
    ("bypass", {
        "id": "T1562.001",
        "name": "Impair Defenses: Disable or Modify Tools",
        "tactic": "Defense Evasion",
        "confidence": "Medium",
    }),
    ("downloadstring", {
        "id": "T1105",
        "name": "Ingress Tool Transfer",
        "tactic": "Command and Control",
        "confidence": "High",
    }),
    ("webclient", {
        "id": "T1105",
        "name": "Ingress Tool Transfer",
        "tactic": "Command and Control",
        "confidence": "Medium",
    }),
    ("net user", {
        "id": "T1136.001",
        "name": "Create Account: Local Account",
        "tactic": "Persistence",
        "confidence": "High",
    }),
]


# ---------------------------------------------------------------------------
# Service
# ---------------------------------------------------------------------------

def _normalise_process(process_name: Optional[str]) -> Optional[str]:
    """Return lowercase basename of a process name."""
    if not process_name:
        return None
    # Strip path if present (e.g. C:\Windows\System32\powershell.exe)
    basename = process_name.replace("\\", "/").split("/")[-1]
    return basename.lower().strip()


def map_events_to_mitre(events: list[dict]) -> MitreResponse:
    """
    Deterministically map search events to MITRE ATT&CK techniques.

    Matching order (all are cumulative, not exclusive):
      1. process_name   → _PROCESS_MAP
      2. event_id       → _EVENT_ID_MAP
      3. command_line   → _CMDLINE_MAP (substring match)

    Duplicate technique IDs are deduplicated, keeping the first (highest
    confidence, since maps are ordered High → Low).
    """
    seen_ids: set[str] = set()
    techniques: list[MitreTechnique] = []

    for event in events:
        # 1. Process name match
        process = _normalise_process(event.get("process_name"))
        if process and process in _PROCESS_MAP:
            tech = _PROCESS_MAP[process]
            if tech["id"] not in seen_ids:
                seen_ids.add(tech["id"])
                techniques.append(MitreTechnique(**tech))
                logger.debug(f"[MITRE] process_name '{process}' → {tech['id']}")

        # 2. Event ID match
        event_id = event.get("event_id")
        if isinstance(event_id, int) and event_id in _EVENT_ID_MAP:
            tech = _EVENT_ID_MAP[event_id]
            if tech["id"] not in seen_ids:
                seen_ids.add(tech["id"])
                techniques.append(MitreTechnique(**tech))
                logger.debug(f"[MITRE] event_id {event_id} → {tech['id']}")

        # 3. Command line substring match
        cmdline = (event.get("command_line") or "").lower()
        if cmdline:
            for substring, tech in _CMDLINE_MAP:
                if substring in cmdline and tech["id"] not in seen_ids:
                    seen_ids.add(tech["id"])
                    techniques.append(MitreTechnique(**tech))
                    logger.debug(f"[MITRE] command_line '{substring}' → {tech['id']}")

    logger.info(f"[MITRE] Mapped {len(events)} event(s) → {len(techniques)} unique technique(s).")
    return MitreResponse(techniques=techniques)
