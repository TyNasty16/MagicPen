import { describe, expect, it } from 'vitest';
import type { FoodLogEntry } from '../db/db';
import { groupPlates, photosOverCap, plateIdFor, plateKey, plateNames, recentPlates, relogEntries } from './plates';

let n = 0;
const e = (over: Partial<FoodLogEntry>): FoodLogEntry => ({ id: ++n, name: 'Food', kcal: 100, proteinG: 5, carbsG: 10, fatG: 2, servings: 1, date: '2026-12-14', meal: 'breakfast', createdAt: `2026-12-14T08:00:0${n % 10}Z`, ...over });

describe('plates (workflow 68)', () => {
  it('Monday breakfast of oatmeal and a banana is one plate with the summed kcal', () => {
    const [p] = groupPlates([e({ name: 'Oatmeal', kcal: 150 }), e({ name: 'Banana', kcal: 105 })]);
    expect(p.entries.map((x) => x.name)).toEqual(['Oatmeal', 'Banana']);
    expect(p.kcal).toBe(255);
    expect(plateNames(p)).toBe('Oatmeal, Banana');
  });
  it('servings count in the plate total', () => {
    expect(groupPlates([e({ kcal: 100, servings: 1.5 })])[0].kcal).toBe(150);
  });
  it('two meals on one day are two plates; foods with no meal are left out', () => {
    const plates = groupPlates([e({ meal: 'breakfast' }), e({ meal: 'lunch', createdAt: '2026-12-14T12:00:00Z' }), e({ meal: 'none' })]);
    expect(plates.map((p) => p.meal)).toEqual(['lunch', 'breakfast']);
  });
  it('entries with the same plateId stay together even if one meal label was edited', () => {
    const plates = groupPlates([e({ plateId: 'a', meal: 'breakfast' }), e({ plateId: 'a', meal: 'snack' })]);
    expect(plates).toHaveLength(1);
  });
  it('old entries without plateId group by day and meal; mixed with new ones by their own key', () => {
    const plates = groupPlates([e({}), e({}), e({ date: '2026-12-15' }), e({ plateId: 'x' })]);
    expect(plates.map((p) => p.entries.length).sort()).toEqual([1, 1, 2]);
    expect(plateKey({ date: '2026-12-14', meal: 'lunch' })).toBe('2026-12-14|lunch');
    expect(plateKey({ date: '2026-12-14', meal: 'lunch', plateId: 'x' })).toBe('x');
  });
  it('recent plates: within the window, newest first, limited, a repeat shown once', () => {
    const list = [
      e({ name: 'Old', date: '2026-11-01', createdAt: '2026-11-01T08:00:00Z' }),
      e({ name: 'Eggs', date: '2026-12-10', createdAt: '2026-12-10T08:00:00Z' }),
      e({ name: 'Eggs', date: '2026-12-12', createdAt: '2026-12-12T08:00:00Z' }),
      e({ name: 'Soup', meal: 'lunch', date: '2026-12-12', createdAt: '2026-12-12T12:00:00Z' }),
    ];
    const r = recentPlates(list, '2026-11-18');
    expect(r.map((p) => `${p.entries[0].name} ${p.date}`)).toEqual(['Soup 2026-12-12', 'Eggs 2026-12-12']);
    expect(recentPlates(list, '2026-11-18', undefined, 1)).toHaveLength(1);
    expect(recentPlates(list, '2026-11-18', '2026-12-12').map((p) => p.date)).toEqual(['2026-12-10']); // the day being logged to is left out
  });
  it('re-logging copies values, meal and servings to the target day with a new plateId', () => {
    const [p] = groupPlates([e({ name: 'Oatmeal', servings: 2, fiberG: 4, steadyId: 'S1' }), e({ name: 'Banana' })]);
    const out = relogEntries(p, '2026-12-16', 'new', new Date('2026-12-16T09:00:00Z'));
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual({ name: 'Oatmeal', kcal: 100, proteinG: 5, carbsG: 10, fatG: 2, fiberG: 4, steadyId: 'S1', servings: 2, meal: 'breakfast', date: '2026-12-16', plateId: 'new', createdAt: '2026-12-16T09:00:00.000Z' });
    expect(out.every((x) => x.id === undefined)).toBe(true);
  });
  it('a new food joins the plate already in that meal; no meal means no plate', () => {
    const day = [e({ plateId: 'b1', meal: 'breakfast' }), e({ meal: 'lunch' })];
    expect(plateIdFor(day, '2026-12-14', 'breakfast')).toBe('b1');
    expect(plateIdFor(day, '2026-12-14', 'lunch')).toBeUndefined(); // old entries: stays on day + meal
    expect(plateIdFor(day, '2026-12-14', 'dinner')).toMatch(/^p/);
    expect(plateIdFor(day, '2026-12-14', 'none')).toBeUndefined();
    expect(plateIdFor([day[0]], '2026-12-14', 'breakfast', day[0].id)).toMatch(/^p/); // moving its only food: a new plate
    const mixed = [e({ meal: 'dinner', createdAt: '2026-12-14T18:00:00Z' }), e({ meal: 'dinner', plateId: 'again', createdAt: '2026-12-14T19:00:00Z' })];
    expect(plateIdFor(mixed, '2026-12-14', 'dinner')).toBe('again'); // joins the newest group
  });
  it('photos over the cap of 60 are removed oldest first', () => {
    const ids = Array.from({ length: 62 }, (_, i) => 62 - i);
    expect(photosOverCap(ids)).toEqual([1, 2]);
    expect(photosOverCap(ids.slice(0, 60))).toEqual([]);
  });
});
