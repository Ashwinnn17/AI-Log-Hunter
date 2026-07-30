import app.api.mitre
import app.services.mitre_service
import app.schemas.mitre
from app.services.mitre_service import map_events_to_mitre

# Quick smoke test with a known PowerShell event
events = [
    {"process_name": "powershell.exe", "event_id": 4688, "command_line": "powershell.exe -ExecutionPolicy Bypass -enc SQBmA..."},
    {"process_name": "cmd.exe", "event_id": 4625},
    {"process_name": "reg.exe"},
    {"event_id": 4624},
]

result = map_events_to_mitre(events)
print(f"Found {len(result.techniques)} techniques:")
for t in result.techniques:
    print(f"  {t.id} | {t.name} | {t.tactic} | {t.confidence}")

print("\nAll imports and mapping logic OK.")
