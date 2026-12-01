// Pure helpers for the journal-look Food and Body screens (workflow 27c).

/** Which foods are on the calorie plate: a veggie first, then protein, then a carb; a full day is one regular plate.
 * Past the target, more piles on. Facts only: nothing here judges the amount. */
export interface PlateStage { veg: boolean; protein: boolean; carb: boolean; extra1: boolean; extra2: boolean; extra3: boolean; extra4: boolean }
export function plateStage(kcal: number, target: number): PlateStage {
  const f = target > 0 ? kcal / target : 0;
  return { veg: f > 0, protein: f >= 0.34, carb: f >= 0.67, extra1: f > 1.1, extra2: f > 1.25, extra3: f > 1.4, extra4: f > 1.6 };
}

/** A plain description of the plate for screen readers. */
export function plateLabel(s: PlateStage): string {
  const items = [s.veg && 'veggies', s.protein && 'protein', s.carb && 'a carb'].filter(Boolean) as string[];
  const extras = [s.extra1, s.extra2, s.extra3, s.extra4].filter(Boolean).length;
  if (!items.length) return 'The plate is empty so far.';
  const list = items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
  return `The plate has ${list}${extras ? `, plus ${extras} extra ${extras === 1 ? 'item' : 'items'}` : ''}.`;
}

/** How many of 10 shapes to colour in: one per tenth of the target (at most 10). */
export const tenths = (amount: number, target: number) => (target > 0 ? Math.min(10, Math.max(0, Math.round((amount / target) * 10))) : 0);

/** Where "you" sit on the tape from start weight to goal weight, 0..1 (outside the range it stays at the ends). */
export function tapeShare(startKg: number, goalKg: number, nowKg: number): number {
  if (startKg === goalKg) return 1;
  return Math.min(1, Math.max(0, (startKg - nowKg) / (startKg - goalKg)));
}

/** A month page for the calendar: blank cells before the 1st (weeks start on Sunday), then one cell per day. */
export function monthCells(year: number, month: number): { blanks: number; days: string[] } {
  const first = new Date(year, month, 1);
  const n = new Date(year, month + 1, 0).getDate();
  const pad = (v: number) => String(v).padStart(2, '0');
  return { blanks: first.getDay(), days: Array.from({ length: n }, (_, i) => `${year}-${pad(month + 1)}-${pad(i + 1)}`) };
}

/** Weigh-ins grouped by day for the calendar, newest first within a day; and the months the calendar can show. */
export function calendarIndex<E extends { id?: number; date: string }>(entries: E[], photoIds: Set<number>, today: string) {
  const byDay = new Map<string, E[]>();
  for (const e of entries) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
  for (const list of byDay.values()) list.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
  const hasPhoto = (d: string) => (byDay.get(d) ?? []).some((e) => photoIds.has(e.id!));
  const month = (d: string) => { const [y, m] = d.split('-').map(Number); return y * 12 + m - 1; };
  const dates = entries.map((e) => e.date);
  const first = Math.min(month(today), ...dates.map(month));
  const last = Math.max(month(today), ...dates.map(month));
  return { byDay, hasPhoto, first, last };
}
