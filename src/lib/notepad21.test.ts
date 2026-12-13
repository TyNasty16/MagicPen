import { describe, expect, it } from 'vitest';
import type { FoodLogEntry } from '../db/db';
import { buildLine } from './buildInfo';
import { recentFoods } from './recentFoods';
import { rangeChange } from './weightChange';

// Workflow 21: Recent foods, the build line in Settings, and the weight change for the chosen range.
const food = (name: string, proteinG: number, createdAt: string, servings = 1, id = 0): FoodLogEntry => ({ id, date: createdAt.slice(0, 10), meal: 'none', name, kcal: 100, proteinG, carbsG: 1, fatG: 1, servings, createdAt });

describe('recent foods', () => {
  it('newest first, one per food, last servings kept, My Foods marked (workflow 46), at most 5', () => {
    const log = [
      food('Yogurt', 15, '2026-11-20T08:00:00Z', 1, 1),
      food('yogurt ', 15, '2026-11-28T08:00:00Z', 2, 2), // same food (name ignoring case), newer
      food('Yogurt', 20, '2026-11-27T08:00:00Z', 1, 3), // different numbers: its own row
      food('Bar', 20, '2026-11-26T08:00:00Z', 1, 4),
      ...['A', 'B', 'C', 'D'].map((n, i) => food(n, 5, `2026-11-1${i}T08:00:00Z`, 1, 10 + i)),
    ];
    const r = recentFoods(log, [{ name: 'Bar', kcal: 100, proteinG: 20, carbsG: 1, fatG: 1 }]);
    expect(r.map((f) => `${f.name}|${f.proteinG}|${f.servings}${f.mine ? '|mine' : ''}`)).toEqual(['yogurt |15|2', 'Yogurt|20|1', 'Bar|20|1|mine', 'D|5|1', 'C|5|1']);
  });
  it('nothing logged: an empty list', () => expect(recentFoods([], [])).toEqual([]));
});

describe('build line', () => {
  it.each([
    [undefined, 'Development build'],
    ['not a date', 'Development build'],
  ])('%s → %s', (iso, out) => expect(buildLine(iso)).toBe(out));
  it('a real build time reads "App updated: …"', () => expect(buildLine('2026-11-29T14:05:00')).toBe('App updated: 29 Nov 2026, 14:05'));
});

describe('weight change for the range', () => {
  const today = new Date(2026, 10, 29);
  const w = (date: string, kg: number) => ({ date, kg });
  it.each([
    ['30 days, a loss', [w('2026-11-01', 90), w('2026-11-29', 89)], '30d', 'imperial', '−2.2 lb in the last 30 days'],
    ['7 days, a gain in kg', [w('2026-11-24', 80), w('2026-11-28', 80.6)], '7d', 'metric', '+0.6 kg in the last 7 days'],
    ['no change', [w('2026-11-01', 90), w('2026-11-29', 90)], '30d', 'metric', 'No change in the last 30 days'],
    ['weigh-ins spanning only 3 days still name the period (owner, 22)', [w('2026-11-26', 90), w('2026-11-29', 89.5)], '90d', 'metric', '−0.5 kg in the last 90 days'],
    ['one weigh-in in range: no line', [w('2026-10-01', 92), w('2026-11-29', 90)], '30d', 'metric', undefined],
    ['All: no line (the tile says "since start")', [w('2026-01-01', 99), w('2026-11-29', 90)], 'all', 'metric', undefined],
  ] as const)('%s', (_, daily, range, u, out) => expect(rangeChange([...daily], range, u, today)).toBe(out));
});

describe('saving a food that was renamed (workflow 64)', () => {
  it('updates the saved food with the same Steady ID, else the same name', async () => {
    const { sameSavedFood } = await import('../db/db');
    const saved = [{ id: 1, name: 'Oat milk, unsweetened', kcal: 40, proteinG: 1, carbsG: 7, fatG: 1, steadyId: 'g111' }, { id: 2, name: 'Soup', kcal: 90, proteinG: 4, carbsG: 9, fatG: 3 }];
    expect(sameSavedFood(saved, { name: 'My morning oat', kcal: 40, proteinG: 1, carbsG: 7, fatG: 1, steadyId: 'g111' })?.id).toBe(1);
    expect(sameSavedFood(saved, { name: 'soup ', kcal: 90, proteinG: 4, carbsG: 9, fatG: 3 })?.id).toBe(2);
    expect(sameSavedFood(saved, { name: 'New', kcal: 1, proteinG: 0, carbsG: 0, fatG: 0, steadyId: 'g999' })).toBeUndefined();
    // Same name, different list food: a new food, not an overwrite.
    expect(sameSavedFood(saved, { name: 'Oat milk, unsweetened', kcal: 45, proteinG: 1, carbsG: 8, fatG: 1, steadyId: 'g222' })).toBeUndefined();
    expect(sameSavedFood(saved, { name: 'oat milk, unsweetened', kcal: 45, proteinG: 1, carbsG: 8, fatG: 1 })?.id).toBe(1);
  });
});
