// utils/formatters.js
// Shared helper functions for formatting data across screens.

/**
 * Formats an ISO date string into a readable format.
 * e.g. "2026-11-30" → "Sun, 30 Nov 2026"
 */
export function formatDate(dateString) {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Returns a colour key name based on parcel status.
 * Used to drive status badge colours.
 */
export function getStatusColor(status) {
  switch (status) {
    case 'Delivered':
      return 'success';
    case 'Out for Delivery':
      return 'primary';
    case 'In Transit':
      return 'warning';
    case 'Pending Slot':
      return 'muted';
    default:
      return 'muted';
  }
}

/**
 * Truncates a string to a given length and appends ellipsis.
 */
export function truncate(str, maxLength = 30) {
  if (!str) return '';
  return str.length > maxLength ? str.slice(0, maxLength) + '…' : str;
}
