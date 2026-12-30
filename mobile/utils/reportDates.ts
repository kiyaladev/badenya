/** Browser date inputs and native date pickers both represent local calendar days. */
export function calendarDay(date: Date): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, i) => String(part).padStart(i ? 2 : 4, '0'))
    .join('-');
}

export function parseCalendarDay(day: string): Date | undefined {
  const date = new Date(day + 'T00:00:00');
  return calendarDay(date) === day ? date : undefined;
}
