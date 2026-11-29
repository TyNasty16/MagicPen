// Weight change for the chosen graph range (workflow 21): first to last weigh-in in the range, as a plain fact.
import { fromDayKey } from './dates';
import { rangeStart, type Range } from './range';
import { displayWeight, weightUnit, type UnitSystem } from './units';

const daysBetween = (a: string, b: string) => Math.round((fromDayKey(b).getTime() - fromDayKey(a).getTime()) / 864e5);

/**
 * "−2.1 lb over 30 days (first to last weigh-in)" or "No change over …". Undefined for All (the tile's "since start"
 * already covers it, owner 2026-11-29) and with fewer than 2 weigh-ins in the range: the line is then not shown. The days
 * named are the real span from the first to the last weigh-in in the range.
 */
export function rangeChange(daily: { date: string; kg: number }[], range: Range, u: UnitSystem, today = new Date()): string | undefined {
  const from = rangeStart(range, today);
  if (range === 'all' || !from) return undefined;
  const inRange = daily.filter((d) => d.date >= from);
  if (inRange.length < 2) return undefined;
  const first = inRange[0], last = inRange[inRange.length - 1];
  const diff = displayWeight(last.kg, u) - displayWeight(first.kg, u);
  const amount = Math.round(Math.abs(diff) * 10) / 10;
  const days = daysBetween(first.date, last.date); // the real span between the two weigh-ins (code review, 2026-11-29)
  const span = `over ${days} ${days === 1 ? 'day' : 'days'} (first to last weigh-in)`;
  return amount === 0 ? `No change ${span}` : `${diff < 0 ? '−' : '+'}${amount.toFixed(1)} ${weightUnit(u)} ${span}`;
}
