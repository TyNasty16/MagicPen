import type { UnitSystem } from './units';
import { flOzToMl, mlToFlOz } from './units';

/** The one quick amount for the owner's units (8 fl oz or 250 ml): the "+" and "−" buttons (workflow 18). */
export const waterStep = (u: UnitSystem): { ml: number; amount: string } =>
  u === 'imperial' ? { ml: flOzToMl(8), amount: '8 fl oz' } : { ml: 250, amount: '250 ml' };

/** Size of a bonus cup on Home once the day's goal is reached (workflow 18): 32 fl oz, or 1 L. Whole ml. */
export const bonusCupMl = (u: UnitSystem) => (u === 'imperial' ? 946 : 1000);

/**
 * What "−" does (workflow 18): takes `ml` off the day's most recent entry (highest id). An entry that size or
 * smaller is deleted; it never spills into an earlier entry, so the total never drops below 0.
 */
export function removeFromLast(entries: { id?: number; ml: number }[], ml: number): { delete: number } | { update: number; ml: number } | null {
  let last: { id: number; ml: number } | null = null;
  for (const e of entries) if (e.id != null && (!last || e.id > last.id)) last = { id: e.id, ml: e.ml };
  if (!last) return null;
  return last.ml <= ml + 0.5 ? { delete: last.id } : { update: last.id, ml: last.ml - ml };
}

/** Amount for display: whole fl oz, or litres to 1 decimal. */
export const waterAmount = (ml: number, u: UnitSystem) => (u === 'imperial' ? String(Math.round(mlToFlOz(ml))) : (ml / 1000).toFixed(1));
export const waterUnit = (u: UnitSystem) => (u === 'imperial' ? 'fl oz' : 'L');
