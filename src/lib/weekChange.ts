// "This week" on Home (workflow 43): the latest weigh-in against the one closest to 7 days before it.
import { daysBetween, fromDayKey } from './dates';
import { displayWeight, weightUnit, type UnitSystem } from './units';

export interface WeekChange { diffKg: number; fromDate: string; days: number }

/** Daily weights (any order). Nothing when there are fewer than two, or none 5–9 days before the latest. */
export function weekChange(weights: { date: string; kg: number }[]): WeekChange | undefined {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.at(-1);
  if (!latest || sorted.length < 2) return undefined;
  const end = fromDayKey(latest.date);
  let best: WeekChange | undefined;
  for (const w of sorted) {
    const days = daysBetween(fromDayKey(w.date), end);
    if (days < 5 || days > 9) continue;
    // Closest to 7 wins; on a tie (6 and 8) the later one, so the comparison stays short.
    if (!best || Math.abs(days - 7) < Math.abs(best.days - 7) || (Math.abs(days - 7) === Math.abs(best.days - 7) && days < best.days)) {
      best = { diffKg: latest.kg - w.kg, fromDate: w.date, days };
    }
  }
  return best;
}

/** "this week" when exactly 7 days back, otherwise "since Mon" (the weekday of the earlier weigh-in). */
export const weekLabel = (c: WeekChange) =>
  c.days === 7 ? 'this week' : `since ${fromDayKey(c.fromDate).toLocaleDateString('en-US', { weekday: 'short' })}`;

export const spokenUnit = (u: UnitSystem) => (u === 'imperial' ? 'pounds' : 'kilograms');

/** A weight change as shown ("−22 lb ↓"; down is green, up red) and read aloud ("down 22 pounds"). Rounds to 0 = no change. */
export function change(diffKg: number, u: UnitSystem) {
  const v = displayWeight(Math.abs(diffKg), u);
  const dir = v === 0 ? 0 : diffKg < 0 ? -1 : 1;
  return {
    dir,
    text: dir === 0 ? '' : `${dir < 0 ? '−' : '+'}${v} ${weightUnit(u)} ${dir < 0 ? '↓' : '↑'}`,
    spoken: dir === 0 ? 'no change' : `${dir < 0 ? 'down' : 'up'} ${v} ${spokenUnit(u)}`,
  };
}
