// Same plate again (workflow 68): a "plate" is the foods of one meal. Entries that share a `plateId` belong together;
// older entries without one group by day + meal. Foods with no meal are never a plate (owner decision).
import type { FoodLogEntry, Meal } from '../db/db';

export const PLATE_DAYS = 30;
export const PLATE_LIMIT = 8;
export const MEAL_PHOTO_CAP = 60;

export interface Plate {
  key: string;
  date: string;
  meal: Meal;
  entries: FoodLogEntry[];
  kcal: number;
  newest: string; // latest createdAt, for ordering
}

/** The plate an entry belongs to: its `plateId`, else its day and meal. */
export const plateKey = (e: Pick<FoodLogEntry, 'plateId' | 'date' | 'meal'>) => e.plateId ?? `${e.date}|${e.meal}`;

export const newPlateId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const stamp = (e: FoodLogEntry) => e.createdAt || e.date;

/** Groups meal entries into plates, newest first. Entries with meal "none" are left out. */
export function groupPlates(entries: FoodLogEntry[]): Plate[] {
  const byKey = new Map<string, Plate>();
  for (const e of entries) {
    if (e.meal === 'none') continue;
    const key = plateKey(e);
    let p = byKey.get(key);
    if (!p) byKey.set(key, (p = { key, date: e.date, meal: e.meal, entries: [], kcal: 0, newest: '' }));
    p.entries.push(e);
    p.kcal += e.kcal * e.servings;
    if (stamp(e) > p.newest) p.newest = stamp(e);
  }
  const plates = [...byKey.values()];
  for (const p of plates) p.entries.sort((a, b) => stamp(a).localeCompare(stamp(b)) || (a.id ?? 0) - (b.id ?? 0));
  return plates.sort((a, b) => b.newest.localeCompare(a.newest) || b.date.localeCompare(a.date));
}

const sameFoods = (p: Plate) => p.entries.map((e) => [e.name.trim().toLowerCase(), e.kcal, e.proteinG, e.servings].join('|')).sort().join('/');

/** Plates on or after `fromDay`, newest first; a plate eaten again shows once, as its newest copy. Plates of `exceptDay`
 *  (the day being logged to) are left out: a meal still being built there isn't a plate to repeat. */
export function recentPlates(entries: FoodLogEntry[], fromDay: string, exceptDay?: string, limit = PLATE_LIMIT): Plate[] {
  const seen = new Set<string>();
  const out: Plate[] = [];
  for (const p of groupPlates(entries.filter((e) => e.date >= fromDay && e.date !== exceptDay))) {
    const k = `${p.meal}:${sameFoods(p)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
    if (out.length === limit) break;
  }
  return out;
}

/** New entries that log a plate again on `date`, at the same meal and servings, with the values copied and a new `plateId`. */
export function relogEntries(plate: Plate, date: string, plateId: string, now: Date): FoodLogEntry[] {
  const at = now.toISOString();
  return plate.entries.map(({ id: _id, plateId: _p, date: _d, createdAt: _c, ...values }) => ({ ...values, date, plateId, createdAt: at }));
}

/** The `plateId` a newly logged food takes: that of the foods already in the same meal that day (none if they have none),
 *  else a new one. So foods logged one by one into a meal stay one plate. */
export function plateIdFor(dayEntries: FoodLogEntry[], date: string, meal: Meal, exceptId?: number): string | undefined {
  if (meal === 'none') return undefined;
  const same = dayEntries.filter((e) => e.date === date && e.meal === meal && e.id !== exceptId).sort((a, b) => stamp(b).localeCompare(stamp(a)));
  return same.length ? same[0].plateId : newPlateId(); // the newest food's plate, if old and new groups share a meal
}

/** Ids of the photos to remove so that at most `cap` remain. Ids rise as photos are added (a replaced photo gets a new id), so the lowest are oldest. */
export function photosOverCap(ids: number[], cap = MEAL_PHOTO_CAP): number[] {
  return ids.length <= cap ? [] : [...ids].sort((a, b) => a - b).slice(0, ids.length - cap);
}

/** "Greek yogurt, Blueberries, Granola" (first few names). */
export const plateNames = (p: Plate, max = 3) => {
  const names = p.entries.map((e) => e.name);
  return names.length > max ? `${names.slice(0, max).join(', ')} + ${names.length - max} more` : names.join(', ');
};
