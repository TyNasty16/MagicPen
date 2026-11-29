// Recent foods (workflow 21): foods logged lately, so one tap fills the Log food form again. Read from the food log
// itself, so no new storage. Foods already in My Foods are left out (they have their own list).
import type { FoodLogEntry, FoodValues } from '../db/db';

export type RecentFood = FoodValues & { servings: number };

const sameKey = (f: FoodValues) => [f.name.trim().toLowerCase(), f.kcal, f.proteinG, f.carbsG, f.fatG, f.fiberG ?? ''].join('|');

/** Up to `limit` different foods, newest first, each with the servings last used. */
export function recentFoods(entries: FoodLogEntry[], mine: FoodValues[], limit = 8): RecentFood[] {
  const skip = new Set(mine.map(sameKey));
  const seen = new Set<string>();
  const out: RecentFood[] = [];
  const newest = [...entries].sort((a, b) => (b.createdAt || b.date).localeCompare(a.createdAt || a.date) || (b.id ?? 0) - (a.id ?? 0));
  for (const e of newest) {
    const k = sameKey(e);
    if (seen.has(k) || skip.has(k) || !e.name.trim()) continue;
    seen.add(k);
    out.push({ name: e.name, servingDesc: e.servingDesc, kcal: e.kcal, proteinG: e.proteinG, carbsG: e.carbsG, fatG: e.fatG, fiberG: e.fiberG, servings: e.servings });
    if (out.length === limit) break;
  }
  return out;
}

/** How far back Recent looks. */
export const RECENT_DAYS = 60;
