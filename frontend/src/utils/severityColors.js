/* ===================================================
   Severity → Color Mapping
   Returns CSS variable references for each severity
   =================================================== */

const SEVERITY_MAP = {
  Critical:      { bg: 'var(--color-critical-light)', text: 'var(--color-critical)', dot: '#DC2626' },
  High:          { bg: 'var(--color-high-light)',     text: 'var(--color-high)',     dot: '#EA580C' },
  Medium:        { bg: 'var(--color-warning-light)',  text: 'var(--color-warning)',  dot: '#FACC15' },
  Low:           { bg: 'var(--color-success-light)',  text: 'var(--color-success)',  dot: '#16A34A' },
  Informational: { bg: 'var(--color-info-light)',     text: 'var(--color-info)',     dot: '#06B6D4' },
};

/**
 * Get severity color set by level name.
 * @param {string} severity
 * @returns {{ bg: string, text: string, dot: string }}
 */
export function getSeverityColors(severity) {
  return SEVERITY_MAP[severity] || SEVERITY_MAP['Informational'];
}

/**
 * Get just the badge CSS class for a severity level.
 * @param {string} severity
 * @returns {string}
 */
export function getSeverityBadgeClass(severity) {
  const map = {
    Critical:      'badge-critical',
    High:          'badge-high',
    Medium:        'badge-warning',
    Low:           'badge-success',
    Informational: 'badge-info',
  };
  return map[severity] || 'badge-info';
}

export default SEVERITY_MAP;
