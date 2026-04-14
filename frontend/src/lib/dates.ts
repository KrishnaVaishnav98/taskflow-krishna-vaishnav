import { parse, parseISO } from 'date-fns'

/**
 * Parse a due_date string as LOCAL time.
 * Handles both "yyyy-MM-dd" (date-only) and full ISO strings.
 * Critical: `new Date("2026-04-14")` parses as UTC midnight, which shifts to previous day in negative timezones.
 */
export function parseDueDate(dueDate: string): Date {
  if (dueDate.length === 10) return parse(dueDate, 'yyyy-MM-dd', new Date())
  return parseISO(dueDate)
}
