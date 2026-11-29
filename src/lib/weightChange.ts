// Weight change for the chosen graph range (workflow 21): first to last weigh-in in the range, as a plain fact.
import { rangeStart, type Range } from './range';
import { displayWeight, weightUnit, type UnitSystem } from './units';

const RANGE_DAYS: Record<Exclude<Range, 'all'>, number> = { '7d': 7, '30d': 30, '90d': 90 };

/**
 * "−2.2 lb in the last 30 days" or "No change in the last 30 days": the change from the first to the last weigh-in in the
 * period you are viewing, named by that period (owner, workflow 22). Undefined for All (the tile's "since start" already
 * covers it) and with fewer than 2 weigh-ins in the range: the line is then not shown.
 */
export function rangeChange(daily: { date: string; kg: number }[], range: Range, u: UnitSystem, today = new Date()): string | undefined {
  const from = rangeStart(range, today);
  if (range === 'all' || !from) return undefined;
  const inRange = daily.filter((d) => d.date >= from);
  if (inRange.length < 2) return undefined;
  const first = inRange[0], last = inRange[inRange.length - 1];
  const diff = displayWeight(last.kg, u) - displayWeight(first.kg, u);
  const amount = Math.round(Math.abs(diff) * 10) / 10;
  const span = `in the last ${RANGE_DAYS[range]} days`;
  return amount === 0 ? `No change ${span}` : `${diff < 0 ? '−' : '+'}${amount.toFixed(1)} ${weightUnit(u)} ${span}`;
}
