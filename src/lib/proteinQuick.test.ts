import { describe, expect, it } from 'vitest';
import { proteinQuickEntry, proteinQuickG } from './proteinQuick';

describe('protein quick add', () => {
  it('defaults to 25 g', () => {
    expect(proteinQuickG({})).toBe(25);
    expect(proteinQuickG({ proteinQuickG: NaN })).toBe(25);
  });
  it('keeps the amount to 1–100 whole grams', () => {
    expect(proteinQuickG({ proteinQuickG: 0 })).toBe(1);
    expect(proteinQuickG({ proteinQuickG: 250 })).toBe(100);
    expect(proteinQuickG({ proteinQuickG: 30.4 })).toBe(30);
  });
  it('logs protein only at 4 kcal per gram', () => {
    const e = proteinQuickEntry(30, '2026-12-06', new Date('2026-12-06T09:00:00Z'));
    expect(e).toMatchObject({ name: 'Protein (quick add)', proteinG: 30, kcal: 120, carbsG: 0, fatG: 0, servings: 1, meal: 'none', date: '2026-12-06' });
  });
});
