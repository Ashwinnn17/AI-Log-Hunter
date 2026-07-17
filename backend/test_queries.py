import json
import urllib.request
import urllib.error

queries = [
    'Show suspicious PowerShell executions',
    'Show registry modifications',
    'Find failed login attempts',
    'Show Security events',
    'Show Sysmon events',
    'Show PowerShell activity',
    'Show pwsh executions',
    'Show Chrome activity',
    'Bananas dancing on Mars'
]

for q in queries:
    print(f"\n--- {q} ---")
    data = json.dumps({"query": q}).encode('utf-8')
    req = urllib.request.Request('http://localhost:8000/ai/search', data=data, headers={'Content-Type': 'application/json'})
    try:
        response = urllib.request.urlopen(req)
        print(f"Status Code: {response.getcode()}")
        print(json.dumps(json.loads(response.read().decode('utf-8')), indent=2))
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        print(json.dumps(json.loads(e.read().decode('utf-8')), indent=2))
    except Exception as e:
        print(f"Error: {e}")
