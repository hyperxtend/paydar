/** Formats an ISO date for display, e.g. "7 Dec 2026" (or "7 December 2026" with month: 'long'). */
export function formatDate(date: string, month: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month, year: 'numeric' }).format(new Date(date))
}
