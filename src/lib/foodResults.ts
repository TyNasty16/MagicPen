// One search list for the Log food sheet (workflow 46): your saved foods first, then the newest data —
// USDA Branded (2026), USDA generic (2024), restaurant items (2018). Open Food Facts stays behind "Search online".
import type { Food, FoodValues } from '../db/db';
import { brandedId, brandedName, searchBranded, type BrandedRow } from './brandedFoods';
import { isRestaurant, matches, searchFoods, usdaId, words, type UsdaFood } from './foodSearch';

export type FoodHit =
  | { source: 'mine'; food: Food }
  | { source: 'brand'; row: BrandedRow }
  | { source: 'generic' | 'restaurant'; food: UsdaFood };
export type FoodSource = FoodHit['source'];

/** Small tag on each row (owner decision, workflow 46). */
export const SOURCE_TAG: Record<FoodSource, string> = { mine: 'Yours', brand: 'Brand', generic: 'Generic', restaurant: 'Restaurant' };
/** Most rows per group (owner decision, workflow 46). */
export const SOURCE_CAP: Record<FoodSource, number> = { mine: 5, brand: 10, generic: 10, restaurant: 5 };

/** Saved foods whose name has a word starting with each typed word (name only, owner decision). Name starting with the first word first, then shorter, A–Z. */
export function searchMine<F extends FoodValues>(foods: F[], query: string, max = SOURCE_CAP.mine): F[] {
  const q = words(query);
  if (q.length === 0) return [];
  const hits: { f: F; rank: number }[] = [];
  for (const f of foods) {
    const w = words(f.name);
    if (q.every((x) => w.some((y) => matches(y, x)))) hits.push({ f, rank: matches(w[0], q[0]) ? 0 : 1 });
  }
  hits.sort((a, b) => a.rank - b.rank || a.f.name.length - b.f.name.length || a.f.name.localeCompare(b.f.name));
  return hits.slice(0, max).map((h) => h.f);
}

export const hitName = (h: FoodHit) => (h.source === 'mine' ? h.food.name : h.source === 'brand' ? brandedName(h.row) : h.food[0]);

/**
 * The merged list: Yours, Brand, Generic, Restaurant, each group capped. A food you saved (same Steady ID, or else
 * the same name ignoring case) is not repeated lower down, so a saved copy of a list food shows once, as Yours,
 * even after you rename it (workflow 64). A saved food that matches the search by its old name only is not shown.
 */
export function mergeResults(query: string, sources: { mine?: Food[]; brand?: BrandedRow[]; usda?: UsdaFood[] }): FoodHit[] {
  const usda = sources.usda ? searchFoods(sources.usda, query, sources.usda.length) : [];
  const list: FoodHit[] = [
    ...(sources.brand ? searchBranded(sources.brand, query, SOURCE_CAP.brand) : []).map((row): FoodHit => ({ source: 'brand', row })),
    ...usda.filter((f) => !isRestaurant(f)).slice(0, SOURCE_CAP.generic).map((food): FoodHit => ({ source: 'generic', food })),
    ...usda.filter(isRestaurant).slice(0, SOURCE_CAP.restaurant).map((food): FoodHit => ({ source: 'restaurant', food })),
  ];
  const byId = new Map((sources.mine ?? []).filter((f) => f.steadyId).map((f) => [f.steadyId!, f]));
  const idOf = (h: FoodHit) => (h.source === 'brand' ? brandedId(h.row) : h.source === 'mine' ? undefined : usdaId(h.food));
  const mine = searchMine(sources.mine ?? [], query);
  // A list food you saved and renamed still shows, as Yours, when you search its list name (workflow 64).
  for (const h of list) {
    const f = byId.get(idOf(h) ?? '');
    if (f && !mine.includes(f)) mine.push(f);
  }
  // A name match only hides a list row when one side has no Steady ID; two different IDs are two foods.
  const savedNames = new Set(mine.filter((f) => !f.steadyId).map((f) => f.name.trim().toLowerCase()));
  const savedIds = new Set(mine.map((f) => f.steadyId).filter(Boolean));
  return [
    ...mine.map((food): FoodHit => ({ source: 'mine', food })),
    ...list.filter((h) => !savedIds.has(idOf(h)) && !savedNames.has(hitName(h).trim().toLowerCase())),
  ];
}
