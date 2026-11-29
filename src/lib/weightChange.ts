// Weight change for the chosen graph range (workflow 21): first to last weigh-in in the range, as a plain fact.
import { fromDayKey } from './dates';
import { rangeStart, type Range } from './range';
import { displayWeight, weightUnit, type UnitSystem } from './units';

const RANGE_DAYS: Record<Exclude<Range, 'all'>, number> = { '7d': 7, '30d': 30, '90d': 90 };
const daysBetween = (a: string, b: string) => Math.round((fromDayKey(b).getTime() - fromDayKey(a).getTime()) / 864e5);

/**
 * "−2.1 lb over 30 days (first to last weigh-in)", "−12.4 lb since your first weigh-in", or "No change over …".
 * Undefined with fewer than 2 weigh-ins in the range (the line is then not shown). If the first weigh-in in the range
 * comes more than 7 days after the range starts, the real span between the two weigh-ins is named instead.
 */
export function rangeChange(daily: { date: string; kg: number }[], range: Range, u: UnitSystem, today = new Date()): string | undefined {
  const from = rangeStart(range, today);
  const inRange = from ? daily.filter((d) => d.date >= from) : daily;
  if (inRange.length < 2) return undefined;
  const first = inRange[0], last = inRange[inRange.length - 1];
  const diff = displayWeight(last.kg, u) - displayWeight(first.kg, u);
  const amount = Math.round(Math.abs(diff) * 10) / 10;
  if (range === 'all') return amount === 0 ? 'No change since your first weigh-in' : `${diff < 0 ? '−' : '+'}${amount.toFixed(1)} ${weightUnit(u)} since your first weigh-in`;
  const days = from && daysBetween(from, first.date) > 7 ? daysBetween(first.date, last.date) : RANGE_DAYS[range];
  const span = `over ${days} ${days === 1 ? 'day' : 'days'} (first to last weigh-in)`;
  return amount === 0 ? `No change ${span}` : `${diff < 0 ? '−' : '+'}${amount.toFixed(1)} ${weightUnit(u)} ${span}`;
}
