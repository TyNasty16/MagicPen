// Workflow 42: fast-food and restaurant items (USDA SR Legacy 2018) in the built-in food list.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combineFoods, fromUsda, isRestaurant, portionsOf, RESTAURANT_NOTE, searchFoods, type UsdaFile } from './foodSearch';

const file = JSON.parse(readFileSync('public/data/usda-foods.json', 'utf8')) as UsdaFile;
const restaurant = file.restaurant ?? [];
const all = combineFoods(file);

describe('restaurant data', () => {
  it('has the Fast Foods and Restaurant Foods items (421 in the 2018 release), no duplicate names', () => {
    expect(restaurant.length).toBeGreaterThan(400);
    expect(new Set(restaurant.map((r) => r[0])).size).toBe(restaurant.length);
  });

  it('every item has five numbers and ends with a 100 g portion', () => {
    for (const r of restaurant) {
      expect(r.slice(1, 6).every((x) => typeof x === 'number' && x >= 0), r[0]).toBe(true);
      expect(portionsOf(r).at(-1)).toEqual(['100 g', 100]);
    }
  });

  it('leaves no all-capitals brand names (e.g. McDONALD\'S)', () => {
    for (const r of restaurant) expect(r[0], r[0]).not.toMatch(/\b(?!KFC\b|BBQ\b|BLT\b)[A-Z]{3,}/);
  });

  it('calories roughly match protein, carbs and fat (4/4/9)', () => {
    for (const r of restaurant) {
      const est = 4 * r[2] + 4 * r[3] + 9 * r[4];
      expect(Math.abs(est - r[1]), r[0]).toBeLessThanOrEqual(Math.max(40, r[1] * 0.2));
    }
  });
});

describe('restaurant search', () => {
  it.each(['mcdonald hash brown', 'mcdonalds hash brown', "McDonald's hash brown"])('"%s" finds the McDonald\'s hash brown', (q) => {
    expect(searchFoods(all, q)[0][0]).toBe("McDonald's, hash brown");
  });

  it('a generic search still lists the generic foods first', () => {
    expect(searchFoods(all, 'hash brown')[0][0]).toBe(searchFoods(file.foods, 'hash brown')[0][0]);
  });

  it('the hash brown has its 1-patty portion and the 2018 note; survey foods have no note', () => {
    const hb = restaurant.find((r) => r[0] === "McDonald's, hash brown")!;
    expect(isRestaurant(hb)).toBe(true);
    expect(fromUsda(hb).portions[0]).toEqual(['1 serving (1 patty)', 53]);
    expect(fromUsda(hb).note).toBe(RESTAURANT_NOTE);
    expect(fromUsda(file.foods[0]).note).toBeUndefined();
  });
});
