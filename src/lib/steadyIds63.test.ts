// Steady IDs on the built-in food list (workflow 63): every row has one, they are unique, rows are unchanged.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { brandedId, fromBranded, type BrandedRow } from './brandedFoods';
import { mergeResults, hitName } from './foodResults';
import { combineFoods, fromUsda, usdaId, type UsdaFile } from './foodSearch';

const file = JSON.parse(readFileSync('public/data/usda-foods.json', 'utf8')) as UsdaFile;
const foods = combineFoods(file);

describe('built-in list IDs', () => {
  it('one ID per row, all unique, generic "g" and restaurant "r"', () => {
    expect(file.format).toBe(2);
    expect(file.ids).toHaveLength(file.foods.length);
    expect(file.restaurantIds).toHaveLength(file.restaurant!.length);
    const ids = foods.map(usdaId);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(usdaId(file.foods[0])).toMatch(/^g\d+$/);
    expect(usdaId(file.restaurant![0])).toMatch(/^r\d+$/);
  });
  it('a picked built-in food carries its ID', () => {
    expect(fromUsda(file.foods[0]).steadyId).toBe(usdaId(file.foods[0]));
  });
  it('same queries give the same foods in the same order as before the IDs (taken from the file before workflow 63)', () => {
    const before: Record<string, string[]> = {
      'greek yogurt': ['Yogurt, Greek, with oats', 'Yogurt, Greek, whole milk, fruit', 'Yogurt, Greek, whole milk, plain', 'Yogurt, Greek, nonfat milk, fruit'],
      'hash brown': ['Potato, hash brown, NFS', 'Potato, hash brown, from fresh', 'Potato, hash brown, from dry mix', 'Potato, hash brown, ready-to-heat'],
      'mcdonalds hash brown': ["McDonald's, hash brown"],
      banana: ['Banana, raw', 'Banana chips', 'Banana split', 'Banana nectar'],
    };
    for (const [q, names] of Object.entries(before)) expect(mergeResults(q, { usda: foods }).map(hitName).slice(0, 4)).toEqual(names);
  });
});

describe('brand IDs', () => {
  const withCode: BrandedRow = ['Oat drink', 'Acme', 50, 1, 0, 0, 0, '12345678905', '100 ml', 100, 'ml'];
  const noCode: BrandedRow = ['Oat drink', 'Acme', 50, 1, 0, 0, 0, '', '100 ml', 100, 'ml', 4];
  it('the barcode is the ID; without one, the FDC number', () => {
    expect(brandedId(withCode)).toBe('u12345678905');
    expect(brandedId(noCode)).toBe('b4');
    expect(brandedId(['x', '', 1, 0, 0, 0, 0, '', '', 0, 'g'])).toBeUndefined(); // an older piece: no ID, still searchable
    expect(fromBranded(noCode).steadyId).toBe('b4');
  });
});
