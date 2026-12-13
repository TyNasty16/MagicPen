import { describe, expect, it } from 'vitest';
import type { FoodValues } from '../db/db';
import type { BrandedRow } from './brandedFoods';
import { combineFoods, type UsdaFood } from './foodSearch';
import { hitName, mergeResults, searchMine, SOURCE_CAP } from './foodResults';

// Workflow 46: one list on the Log food sheet — Yours, Brand, Generic, Restaurant.
const mine = (name: string): FoodValues => ({ name, kcal: 100, proteinG: 10, carbsG: 1, fatG: 1 });
const usda = (name: string): UsdaFood => [name, 90, 5, 10, 3, 0];
const brand = (name: string, b = ''): BrandedRow => [name, b, 95, 9, 4, 2, 0, '', '', 0, 'g'];
const foods = combineFoods({ source: '', release: '', license: '', foods: [usda('Yogurt, NFS'), usda('Yogurt, soy'), usda('Banana, raw')], restaurant: [usda('Frozen yogurt cone')] });

describe('merged food results', () => {
  it('orders Yours, Brand, Generic, Restaurant and tags each', () => {
    const r = mergeResults('yogurt', { mine: [mine('Greek yogurt bowl'), mine('Oats')], brand: [brand('Greek yogurt, plain', 'Fage')], usda: foods });
    expect(r.map((h) => `${h.source}:${hitName(h)}`)).toEqual([
      'mine:Greek yogurt bowl',
      'brand:Greek yogurt, plain (Fage)',
      'generic:Yogurt, NFS',
      'generic:Yogurt, soy',
      'restaurant:Frozen yogurt cone',
    ]);
  });

  it('a saved food is not repeated lower down; other same-name rows are kept', () => {
    const r = mergeResults('yogurt soy', { mine: [mine('yogurt, SOY')], usda: foods });
    expect(r.map((h) => h.source)).toEqual(['mine']);
    const twins = mergeResults('oat milk', { brand: [brand('Oat milk', 'Oatly'), brand('Oat milk', 'Oatly')] });
    expect(twins).toHaveLength(2);
  });

  it('caps each group', () => {
    const many = combineFoods({ source: '', release: '', license: '', foods: Array.from({ length: 30 }, (_, i) => usda(`Rice ${i}`)), restaurant: Array.from({ length: 9 }, (_, i) => usda(`Rice bowl ${i}`)) });
    const r = mergeResults('rice', { mine: Array.from({ length: 8 }, (_, i) => mine(`Rice mine ${i}`)), brand: Array.from({ length: 15 }, (_, i) => brand(`Rice brand ${i}`)), usda: many });
    const count = (s: string) => r.filter((h) => h.source === s).length;
    expect([count('mine'), count('brand'), count('generic'), count('restaurant')]).toEqual([SOURCE_CAP.mine, SOURCE_CAP.brand, SOURCE_CAP.generic, SOURCE_CAP.restaurant]);
  });

  it('works with only some sources loaded, and an empty query gives nothing', () => {
    expect(mergeResults('banana', { usda: foods }).map(hitName)).toEqual(['Banana, raw']);
    expect(mergeResults('  ', { mine: [mine('Oats')], usda: foods })).toEqual([]);
  });

  it('saved foods match by name only, first word first, then shorter', () => {
    expect(searchMine([mine('Protein shake (Fairlife)'), mine('Shake, protein'), mine('Oats')], 'shake').map((f) => f.name)).toEqual(['Shake, protein', 'Protein shake (Fairlife)']);
  });
});

describe('Steady IDs in the merged list (workflow 64)', () => {
  const file = { source: '', release: '', license: '', foods: [['Oat milk, unsweetened', 40, 1, 7, 1, 0]] as UsdaFood[], ids: [111] };
  const usda = combineFoods(file);
  it('a saved, renamed copy of a list food shows once, as Yours, when you search the list name', () => {
    const hits = mergeResults('oat milk', { usda, mine: [{ name: 'My morning oat', kcal: 40, proteinG: 1, carbsG: 7, fatG: 1, steadyId: 'g111' }] });
    expect(hits.map((h) => [h.source, hitName(h)])).toEqual([['mine', 'My morning oat']]);
  });
  it('without an ID, a saved food still hides a list food of the same name', () => {
    const hits = mergeResults('oat milk', { usda, mine: [{ name: 'Oat milk, unsweetened', kcal: 40, proteinG: 1, carbsG: 7, fatG: 1 }] });
    expect(hits.map((h) => h.source)).toEqual(['mine']);
  });
  it('a saved food with a different ID does not hide the list food', () => {
    const hits = mergeResults('oat milk', { usda, mine: [{ name: 'Oat drink', kcal: 40, proteinG: 1, carbsG: 7, fatG: 1, steadyId: 'g999' }] });
    expect(hits.map((h) => h.source)).toEqual(['generic']);
  });
  it('a saved food with the same name but a different ID does not hide the list food', () => {
    const hits = mergeResults('oat milk', { usda, mine: [{ name: 'Oat milk, unsweetened', kcal: 45, proteinG: 1, carbsG: 8, fatG: 1, steadyId: 'g999' }] });
    expect(hits.map((h) => h.source)).toEqual(['mine', 'generic']);
  });
});
