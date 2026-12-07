export function offsetLabel(offset: number): string {
  if (offset < 0) return `${Math.abs(offset)} day${Math.abs(offset) !== 1 ? 's' : ''} before due date`
  if (offset === 0) return 'On the due date'
  return `${offset} day${offset !== 1 ? 's' : ''} after due date (overdue)`
}
