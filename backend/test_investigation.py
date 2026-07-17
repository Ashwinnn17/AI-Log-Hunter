import json
import urllib.request
import urllib.error

# Test 1: empty events list
print("=== Test 1: Empty events ===")
data = json.dumps({"events": []}).encode()
req = urllib.request.Request('http://localhost:8000/ai/investigation', data=data, headers={'Content-Type': 'application/json'})
try:
    res = urllib.request.urlopen(req)
    print(json.dumps(json.loads(res.read()), indent=2))
except urllib.error.HTTPError as e:
    print(f"HTTP {e.code}: {e.read().decode()}")

# Test 2: with real-looking events
print("\n=== Test 2: PowerShell events ===")
events = [
    {
        "timestamp": "2026-07-06T09:00:37",
        "computer": "DESKTOP-THLAB01",
        "provider": "Microsoft-Windows-Security-Auditing",
        "event_id": 4688,
        "username": "CORP\\ashwin",
        "process_name": "powershell.exe",
        "parent_process": "WINWORD.EXE",
        "command_line": "powershell.exe -ExecutionPolicy Bypass -enc SQBmACgA..."
    },
    {
        "timestamp": "2026-07-06T09:01:22",
        "computer": "DESKTOP-THLAB01",
        "provider": "Microsoft-Windows-Sysmon",
        "event_id": 1,
        "username": "CORP\\ashwin",
        "process_name": "powershell.exe",
        "parent_process": "explorer.exe",
        "command_line": "powershell.exe -WindowStyle Hidden -Command IEX..."
    }
]
data = json.dumps({"events": events}).encode()
req = urllib.request.Request('http://localhost:8000/ai/investigation', data=data, headers={'Content-Type': 'application/json'})
try:
    res = urllib.request.urlopen(req, timeout=90)
    print(json.dumps(json.loads(res.read()), indent=2))
except urllib.error.HTTPError as e:
    print(f"HTTP {e.code}: {e.read().decode()}")
