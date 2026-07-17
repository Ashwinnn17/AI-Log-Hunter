/* ===================================================
   Date/Time Formatting Helpers
   =================================================== */

/**
 * Format an ISO date string to a readable date-time.
 * @param {string|Date} date
 * @returns {string} e.g. "Jul 04, 2026 09:15:32"
 */
export function formatDateTime(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }) + ' ' + d.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format an ISO date string to time-only.
 * @param {string|Date} date
 * @returns {string} e.g. "09:15:32"
 */
export function formatTime(date) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format a date to a short date only.
 * @param {string|Date} date
 * @returns {string} e.g. "Jul 04, 2026"
 */
export function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

/**
 * Return a relative time string.
 * @param {string|Date} date
 * @returns {string} e.g. "5 minutes ago"
 */
export function timeAgo(date) {
  const now = Date.now();
  const diff = now - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(date);
}
