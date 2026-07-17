/* ===================================================
   Realistic Mock Data for Windows Threat Hunting
   =================================================== */

// ——— Search Results (Windows / Sysmon Events) ———
export const mockSearchResults = [
  {
    id: 'evt-001',
    timestamp: '2026-07-04T09:01:23Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 4688,
    process: 'powershell.exe',
    parentProcess: 'explorer.exe',
    commandLine: 'powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAA=',
    severity: 'Critical',
    status: 'Suspicious',
    hash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  },
  {
    id: 'evt-002',
    timestamp: '2026-07-04T09:02:45Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 1,
    process: 'cmd.exe',
    parentProcess: 'powershell.exe',
    commandLine: 'cmd.exe /c whoami /all',
    severity: 'High',
    status: 'Suspicious',
    hash: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
  },
  {
    id: 'evt-003',
    timestamp: '2026-07-04T09:03:12Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 13,
    process: 'reg.exe',
    parentProcess: 'cmd.exe',
    commandLine: 'reg add HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run /v Update /d "C:\\Users\\Public\\svchost.exe"',
    severity: 'Critical',
    status: 'Malicious',
    hash: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
  },
  {
    id: 'evt-004',
    timestamp: '2026-07-04T09:04:58Z',
    computer: 'WS-PC0117',
    username: 'NT AUTHORITY\\SYSTEM',
    eventId: 3,
    process: 'svchost.exe',
    parentProcess: 'services.exe',
    commandLine: 'C:\\Users\\Public\\svchost.exe',
    severity: 'Critical',
    status: 'Suspicious',
    hash: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
    destIp: '185.220.101.34',
    destPort: 443,
  },
  {
    id: 'evt-005',
    timestamp: '2026-07-04T09:00:05Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 4624,
    process: 'lsass.exe',
    parentProcess: 'winlogon.exe',
    commandLine: '-',
    severity: 'Informational',
    status: 'Normal',
    hash: '-',
  },
  {
    id: 'evt-006',
    timestamp: '2026-07-04T09:01:00Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 1,
    process: 'WINWORD.EXE',
    parentProcess: 'explorer.exe',
    commandLine: '"C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE" /n "C:\\Users\\jsmith\\Documents\\Q3_Report.docx"',
    severity: 'Low',
    status: 'Normal',
    hash: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
  },
  {
    id: 'evt-007',
    timestamp: '2026-07-04T09:05:30Z',
    computer: 'WS-PC0117',
    username: 'NT AUTHORITY\\SYSTEM',
    eventId: 22,
    process: 'svchost.exe',
    parentProcess: 'services.exe',
    commandLine: '-',
    severity: 'High',
    status: 'Suspicious',
    hash: '-',
    dnsQuery: 'cdn-update.malware-c2.xyz',
  },
  {
    id: 'evt-008',
    timestamp: '2026-07-04T08:55:14Z',
    computer: 'DC-SERVER01',
    username: 'CORP\\admin_backup',
    eventId: 4625,
    process: 'lsass.exe',
    parentProcess: 'svchost.exe',
    commandLine: '-',
    severity: 'Medium',
    status: 'Failed Login',
    hash: '-',
  },
  {
    id: 'evt-009',
    timestamp: '2026-07-04T09:06:11Z',
    computer: 'WS-PC0117',
    username: 'CORP\\jsmith',
    eventId: 1,
    process: 'rundll32.exe',
    parentProcess: 'powershell.exe',
    commandLine: 'rundll32.exe C:\\Users\\Public\\update.dll,DllRegisterServer',
    severity: 'Critical',
    status: 'Malicious',
    hash: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7',
  },
  {
    id: 'evt-010',
    timestamp: '2026-07-04T09:07:45Z',
    computer: 'WS-PC0117',
    username: 'NT AUTHORITY\\SYSTEM',
    eventId: 11,
    process: 'svchost.exe',
    parentProcess: 'services.exe',
    commandLine: '-',
    severity: 'High',
    status: 'Suspicious',
    hash: '-',
    filePath: 'C:\\Users\\Public\\update.dll',
  },
];

// ——— Investigation Data ———
export const mockInvestigation = {
  id: 'INV-2026-0704-001',
  title: 'Suspected Cobalt Strike Activity on WS-PC0117',
  status: 'In Progress',
  severity: 'Critical',
  assignee: 'Sarah Chen',
  createdAt: '2026-07-04T09:10:00Z',
  updatedAt: '2026-07-04T10:30:00Z',
  summary:
    'Multiple indicators of compromise detected on workstation WS-PC0117. An encoded PowerShell command was executed via WINWORD.EXE, followed by reconnaissance commands, registry persistence, outbound C2 communication to 185.220.101.34, and a suspicious DLL loaded via rundll32.exe. Behavioral patterns are consistent with Cobalt Strike post-exploitation framework.',
  affectedAssets: ['WS-PC0117', 'DC-SERVER01'],
  alertCount: 12,
  eventCount: 847,
};

// ——— Attack Timeline ———
export const mockTimeline = [
  {
    id: 'tl-001',
    time: '2026-07-04T09:00:05Z',
    title: 'User Login',
    description: 'User CORP\\jsmith authenticated to WS-PC0117 via interactive logon (Event 4624).',
    severity: 'Informational',
    eventId: 4624,
    process: 'lsass.exe',
  },
  {
    id: 'tl-002',
    time: '2026-07-04T09:01:00Z',
    title: 'Microsoft Word Launched',
    description: 'WINWORD.EXE opened Q3_Report.docx. This document may contain a malicious macro.',
    severity: 'Low',
    eventId: 1,
    process: 'WINWORD.EXE',
  },
  {
    id: 'tl-003',
    time: '2026-07-04T09:01:23Z',
    title: 'Encoded PowerShell Execution',
    description: 'powershell.exe launched with -EncodedCommand flag from Word. Highly suspicious — likely macro-based payload delivery.',
    severity: 'Critical',
    eventId: 4688,
    process: 'powershell.exe',
  },
  {
    id: 'tl-004',
    time: '2026-07-04T09:02:45Z',
    title: 'Reconnaissance Activity',
    description: 'cmd.exe spawned from PowerShell running "whoami /all" — typical post-exploitation reconnaissance.',
    severity: 'High',
    eventId: 1,
    process: 'cmd.exe',
  },
  {
    id: 'tl-005',
    time: '2026-07-04T09:03:12Z',
    title: 'Registry Persistence Established',
    description: 'reg.exe added a Run key pointing to C:\\Users\\Public\\svchost.exe — persistence mechanism for the implant.',
    severity: 'Critical',
    eventId: 13,
    process: 'reg.exe',
  },
  {
    id: 'tl-006',
    time: '2026-07-04T09:04:58Z',
    title: 'Outbound C2 Connection',
    description: 'Masqueraded svchost.exe established HTTPS connection to 185.220.101.34:443 — known Cobalt Strike C2 infrastructure.',
    severity: 'Critical',
    eventId: 3,
    process: 'svchost.exe',
  },
  {
    id: 'tl-007',
    time: '2026-07-04T09:05:30Z',
    title: 'Suspicious DNS Query',
    description: 'DNS resolution for cdn-update.malware-c2.xyz — likely C2 domain for beacon communication.',
    severity: 'High',
    eventId: 22,
    process: 'svchost.exe',
  },
  {
    id: 'tl-008',
    time: '2026-07-04T09:06:11Z',
    title: 'DLL Side-Loading',
    description: 'rundll32.exe loaded C:\\Users\\Public\\update.dll — possible Cobalt Strike reflective DLL injection.',
    severity: 'Critical',
    eventId: 1,
    process: 'rundll32.exe',
  },
];

// ——— MITRE ATT&CK Mappings ———
export const mockMITRETechniques = [
  {
    id: 'T1059.001',
    name: 'PowerShell',
    tactic: 'Execution',
    description: 'Adversary used encoded PowerShell commands to execute the initial payload delivered via a malicious Word document.',
    severity: 'Critical',
  },
  {
    id: 'T1204.002',
    name: 'Malicious File',
    tactic: 'Execution',
    description: 'User opened a weaponized Word document containing macro code that triggered the attack chain.',
    severity: 'High',
  },
  {
    id: 'T1547.001',
    name: 'Registry Run Keys',
    tactic: 'Persistence',
    description: 'Persistence established via HKCU Run key pointing to a masqueraded svchost.exe binary in Public folder.',
    severity: 'Critical',
  },
  {
    id: 'T1036.005',
    name: 'Match Legitimate Name or Location',
    tactic: 'Defense Evasion',
    description: 'Malicious binary named svchost.exe placed in C:\\Users\\Public to evade detection by mimicking legitimate process.',
    severity: 'High',
  },
  {
    id: 'T1071.001',
    name: 'Web Protocols',
    tactic: 'Command and Control',
    description: 'C2 communication conducted over HTTPS (port 443) to blend with normal web traffic.',
    severity: 'Critical',
  },
  {
    id: 'T1033',
    name: 'System Owner/User Discovery',
    tactic: 'Discovery',
    description: 'Executed "whoami /all" to enumerate current user privileges and group memberships.',
    severity: 'Medium',
  },
  {
    id: 'T1055.001',
    name: 'Dynamic-link Library Injection',
    tactic: 'Defense Evasion',
    description: 'Used rundll32.exe to load malicious DLL, likely for reflective DLL injection technique.',
    severity: 'Critical',
  },
  {
    id: 'T1568.002',
    name: 'Domain Generation Algorithms',
    tactic: 'Command and Control',
    description: 'Suspicious DNS query for cdn-update.malware-c2.xyz suggests use of purpose-built C2 infrastructure.',
    severity: 'High',
  },
];

// ——— Indicators of Compromise ———
export const mockIOCs = {
  ips: [
    { value: '185.220.101.34', context: 'Cobalt Strike C2 Server', severity: 'Critical' },
    { value: '91.215.85.142', context: 'Secondary C2 endpoint', severity: 'High' },
    { value: '45.153.160.19', context: 'Payload hosting server', severity: 'High' },
  ],
  domains: [
    { value: 'cdn-update.malware-c2.xyz', context: 'Beacon C2 domain', severity: 'Critical' },
    { value: 'sync-api.cloudfront-cdn.net', context: 'Fallback C2 domain', severity: 'High' },
  ],
  urls: [
    { value: 'https://185.220.101.34/updates/check', context: 'C2 check-in URL', severity: 'Critical' },
    { value: 'https://cdn-update.malware-c2.xyz/beacon', context: 'Beacon callback URL', severity: 'Critical' },
  ],
  sha256: [
    { value: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2', context: 'powershell.exe (encoded launcher)', severity: 'Critical' },
    { value: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7', context: 'update.dll (Cobalt Strike DLL)', severity: 'Critical' },
  ],
  md5: [
    { value: 'e99a18c428cb38d5f260853678922e03', context: 'svchost.exe (masqueraded)', severity: 'Critical' },
    { value: 'd8578edf8458ce06fbc5bb76a58c5ca4', context: 'update.dll', severity: 'High' },
  ],
};

// ——— AI Investigation Summary ———
export const mockAISummary = [
  {
    role: 'assistant',
    content: `## Investigation Summary — INV-2026-0704-001

**Classification:** Cobalt Strike Post-Exploitation Activity  
**Confidence:** 95% — High Confidence

### Key Findings

1. **Initial Access:** A weaponized Word document (\`Q3_Report.docx\`) was opened by user \`CORP\\jsmith\` at 09:01. The document contained a VBA macro that spawned a hidden, encoded PowerShell process.

2. **Execution:** The encoded PowerShell command (Base64) downloaded and executed a Cobalt Strike beacon payload in memory. The \`-nop -w hidden\` flags indicate deliberate evasion of security controls.

3. **Persistence:** The attacker established persistence via a registry Run key (\`HKCU\\...\\Run\\Update\`) pointing to a masqueraded binary (\`C:\\Users\\Public\\svchost.exe\`).

4. **Command & Control:** The beacon established an HTTPS connection to \`185.220.101.34:443\`, a known Cobalt Strike team server. DNS queries to \`cdn-update.malware-c2.xyz\` confirm active C2 communication.

5. **Defense Evasion:** The malware uses process name masquerading (svchost.exe), reflective DLL injection via rundll32.exe, and encrypted C2 channels to evade detection.

### Risk Assessment
This is an **active compromise** with the attacker having established persistent access and command-and-control capabilities. The attack chain is consistent with a sophisticated threat actor using commodity Cobalt Strike tooling.`,
  },
  {
    role: 'assistant',
    content: `### Recommended Immediate Actions

1. 🔴 **Isolate WS-PC0117** from the network immediately to prevent lateral movement.
2. 🔴 **Block C2 infrastructure** — Add 185.220.101.34 and cdn-update.malware-c2.xyz to perimeter blocklists.
3. 🟠 **Reset credentials** for CORP\\jsmith and any accounts that authenticated on the compromised host.
4. 🟠 **Hunt laterally** — Search for the same IOCs across all endpoints.
5. 🟡 **Preserve forensic evidence** — Capture memory dump and disk image of WS-PC0117 before remediation.
6. 🟡 **Review email logs** — Identify the delivery vector for Q3_Report.docx and check for additional recipients.`,
  },
];

// ——— Recommended Actions ———
export const mockRecommendedActions = [
  { id: 'act-1', priority: 'Critical', text: 'Isolate WS-PC0117 from the network', completed: false },
  { id: 'act-2', priority: 'Critical', text: 'Block IP 185.220.101.34 at the perimeter firewall', completed: false },
  { id: 'act-3', priority: 'Critical', text: 'Block domain cdn-update.malware-c2.xyz in DNS sinkhole', completed: false },
  { id: 'act-4', priority: 'High', text: 'Reset credentials for CORP\\jsmith', completed: false },
  { id: 'act-5', priority: 'High', text: 'Scan all endpoints for matching IOCs', completed: false },
  { id: 'act-6', priority: 'Medium', text: 'Capture memory dump from WS-PC0117', completed: false },
  { id: 'act-7', priority: 'Medium', text: 'Review email gateway logs for Q3_Report.docx delivery', completed: false },
  { id: 'act-8', priority: 'Low', text: 'Update detection rules for encoded PowerShell execution', completed: false },
];

// ——— Analytics Data ———
export const analyticsData = {
  eventIdDistribution: [
    { name: '4688 - Process Creation', count: 12540 },
    { name: '4624 - Logon Success', count: 8920 },
    { name: '1 - Process Create (Sysmon)', count: 7430 },
    { name: '4625 - Logon Failure', count: 3200 },
    { name: '3 - Network Connect', count: 2870 },
    { name: '13 - Registry Set', count: 1950 },
    { name: '11 - File Created', count: 1640 },
    { name: '22 - DNS Query', count: 1280 },
  ],
  topProcesses: [
    { name: 'svchost.exe', count: 4850 },
    { name: 'powershell.exe', count: 2340 },
    { name: 'cmd.exe', count: 1890 },
    { name: 'explorer.exe', count: 1650 },
    { name: 'chrome.exe', count: 1420 },
    { name: 'WINWORD.EXE', count: 980 },
    { name: 'rundll32.exe', count: 650 },
    { name: 'reg.exe', count: 420 },
  ],
  topUsers: [
    { name: 'NT AUTHORITY\\SYSTEM', count: 8450 },
    { name: 'CORP\\jsmith', count: 3240 },
    { name: 'CORP\\admin_backup', count: 2180 },
    { name: 'CORP\\svc_sql', count: 1960 },
    { name: 'CORP\\mwilson', count: 1540 },
    { name: 'CORP\\agarcia', count: 1280 },
  ],
  mitreTechniques: [
    { name: 'T1059 - Command Scripting', count: 3420 },
    { name: 'T1547 - Boot/Logon Autostart', count: 1850 },
    { name: 'T1071 - Application Layer', count: 1620 },
    { name: 'T1055 - Process Injection', count: 980 },
    { name: 'T1036 - Masquerading', count: 870 },
    { name: 'T1033 - System Discovery', count: 650 },
  ],
  eventsOverTime: [
    { time: '00:00', events: 120, alerts: 3 },
    { time: '02:00', events: 85, alerts: 1 },
    { time: '04:00', events: 95, alerts: 2 },
    { time: '06:00', events: 210, alerts: 5 },
    { time: '08:00', events: 890, alerts: 18 },
    { time: '09:00', events: 1450, alerts: 42 },
    { time: '10:00', events: 1380, alerts: 35 },
    { time: '11:00', events: 1200, alerts: 28 },
    { time: '12:00', events: 980, alerts: 15 },
    { time: '13:00', events: 1100, alerts: 22 },
    { time: '14:00', events: 1350, alerts: 31 },
    { time: '15:00', events: 1280, alerts: 27 },
    { time: '16:00', events: 1050, alerts: 19 },
    { time: '17:00', events: 680, alerts: 12 },
    { time: '18:00', events: 420, alerts: 8 },
    { time: '20:00', events: 250, alerts: 4 },
    { time: '22:00', events: 180, alerts: 2 },
  ],
  severityDistribution: [
    { name: 'Critical', value: 47, fill: '#DC2626' },
    { name: 'High', value: 128, fill: '#EA580C' },
    { name: 'Medium', value: 312, fill: '#FACC15' },
    { name: 'Low', value: 845, fill: '#16A34A' },
    { name: 'Informational', value: 2640, fill: '#06B6D4' },
  ],
};

// ——— Reports ———
export const mockReports = [
  {
    id: 'rpt-001',
    title: 'Weekly Threat Summary — Week 27',
    description: 'Comprehensive summary of all detected threats, alerts, and investigations for the week of June 30 – July 6, 2026.',
    createdAt: '2026-07-04T14:00:00Z',
    type: 'Weekly Summary',
    status: 'Completed',
  },
  {
    id: 'rpt-002',
    title: 'Incident Report — INV-2026-0704-001',
    description: 'Detailed incident report for the Cobalt Strike activity detected on WS-PC0117 including timeline, IOCs, and remediation steps.',
    createdAt: '2026-07-04T11:30:00Z',
    type: 'Incident Report',
    status: 'Completed',
  },
  {
    id: 'rpt-003',
    title: 'Failed Login Analysis — June 2026',
    description: 'Analysis of failed authentication attempts across all domain controllers for the month of June 2026.',
    createdAt: '2026-07-01T09:00:00Z',
    type: 'Analysis Report',
    status: 'Completed',
  },
  {
    id: 'rpt-004',
    title: 'PowerShell Execution Audit',
    description: 'Audit of all PowerShell executions with encoded commands, download cradles, and bypass flags detected in the past 30 days.',
    createdAt: '2026-06-28T16:00:00Z',
    type: 'Audit Report',
    status: 'Completed',
  },
  {
    id: 'rpt-005',
    title: 'MITRE ATT&CK Coverage Report',
    description: 'Assessment of detection coverage across MITRE ATT&CK techniques with gap analysis and recommendations.',
    createdAt: '2026-06-25T10:00:00Z',
    type: 'Coverage Report',
    status: 'Draft',
  },
  {
    id: 'rpt-006',
    title: 'Monthly Executive Summary — June 2026',
    description: 'High-level executive summary of security posture, key metrics, and notable incidents for June 2026.',
    createdAt: '2026-07-02T08:00:00Z',
    type: 'Executive Summary',
    status: 'Completed',
  },
];

// ——— Recently Uploaded Files ———
export const mockUploadedFiles = [
  { id: 'upl-001', name: 'Security-Jul04.evtx', size: '24.5 MB', format: '.evtx', uploadedAt: '2026-07-04T08:30:00Z', status: 'Processed', events: 12540 },
  { id: 'upl-002', name: 'Sysmon-Jul04.evtx', size: '18.2 MB', format: '.evtx', uploadedAt: '2026-07-04T08:32:00Z', status: 'Processed', events: 8430 },
  { id: 'upl-003', name: 'DC-Server01-Security.evtx', size: '45.8 MB', format: '.evtx', uploadedAt: '2026-07-04T08:35:00Z', status: 'Processing', events: null },
  { id: 'upl-004', name: 'firewall-export.csv', size: '8.1 MB', format: '.csv', uploadedAt: '2026-07-03T14:20:00Z', status: 'Processed', events: 5620 },
  { id: 'upl-005', name: 'proxy-logs.json', size: '12.3 MB', format: '.json', uploadedAt: '2026-07-03T10:15:00Z', status: 'Failed', events: null },
];

// ——— Upload Statistics ———
export const mockUploadStats = {
  totalFiles: 23,
  totalEvents: 128450,
  processedToday: 5,
  failedToday: 1,
};
