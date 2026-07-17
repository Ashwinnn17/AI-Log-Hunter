/* ===================================================
   App-wide Constants
   =================================================== */

export const APP_NAME = 'ThreatLens';
export const APP_TAGLINE = 'AI-Powered Windows Threat Hunting Platform';
export const APP_VERSION = '1.0.0';

/** Route paths */
export const ROUTES = {
  UPLOAD:        '/',
  HUNT:          '/hunt',
  AI_HUNT:       '/ai-hunt',
  INVESTIGATION: '/investigation',
  ANALYTICS:     '/analytics',
  REPORTS:       '/reports',
  ABOUT:         '/about',
};

/** Severity levels used across the app */
export const SEVERITY = {
  CRITICAL: 'Critical',
  HIGH:     'High',
  MEDIUM:   'Medium',
  LOW:      'Low',
  INFO:     'Informational',
};

/** Windows Event IDs the platform monitors */
export const EVENT_IDS = {
  1:    'Process Creation (Sysmon)',
  3:    'Network Connection (Sysmon)',
  11:   'File Created (Sysmon)',
  13:   'Registry Value Set (Sysmon)',
  22:   'DNS Query (Sysmon)',
  4688: 'Process Creation (Security)',
  4624: 'Logon Success (Security)',
  4625: 'Logon Failure (Security)',
};

/** Supported upload file formats */
export const SUPPORTED_FORMATS = [
  { ext: '.evtx', label: 'Windows Event Log' },
  { ext: '.xml',  label: 'XML Export' },
  { ext: '.json', label: 'JSON Log' },
  { ext: '.csv',  label: 'CSV Export' },
];

/** Time range presets for the search dropdown */
export const TIME_RANGES = [
  { value: '15m',  label: 'Last 15 minutes' },
  { value: '1h',   label: 'Last 1 hour' },
  { value: '4h',   label: 'Last 4 hours' },
  { value: '12h',  label: 'Last 12 hours' },
  { value: '24h',  label: 'Last 24 hours' },
  { value: '7d',   label: 'Last 7 days' },
  { value: '30d',  label: 'Last 30 days' },
  { value: 'custom', label: 'Custom range' },
];

/** MITRE ATT&CK tactic colours */
export const MITRE_TACTICS = [
  'Initial Access',
  'Execution',
  'Persistence',
  'Privilege Escalation',
  'Defense Evasion',
  'Credential Access',
  'Discovery',
  'Lateral Movement',
  'Collection',
  'Command and Control',
  'Exfiltration',
  'Impact',
];
