// Build line in Settings (workflow 21): when this copy of the app was made, so you can tell an update arrived.
/** "App updated: 29 Nov 2026, 14:05" (day-month-year, 24-hour) in the phone's own time zone, or "Development build". */
export function buildLine(iso: string | undefined, locale?: string): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return 'Development build';
  const date = d.toLocaleDateString(locale ?? 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString(locale ?? 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return `App updated: ${date}, ${time}`;
}
