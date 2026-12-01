import { describe, expect, it } from 'vitest';
import { calendarIndex, monthCells, plateLabel, plateStage, tapeShare, tenths } from './journalFood';

describe('calorie plate', () => {
  it.each([
    [0, 'none'], [100, 'veg'], [800, 'veg+protein'], [1600, 'veg+protein+carb'], [2000, 'veg+protein+carb'], [2300, '+1'], [2600, '+2'], [2900, '+3'], [3300, '+4'],
  ])('%i of 2000 kcal → %s', (kcal, want) => {
    const s = plateStage(kcal, 2000);
    const base = [s.veg && 'veg', s.protein && 'protein', s.carb && 'carb'].filter(Boolean).join('+') || 'none';
    const extras = [s.extra1, s.extra2, s.extra3, s.extra4].filter(Boolean).length;
    expect(extras ? `+${extras}` : base).toBe(want);
  });
  it('no target: an empty plate', () => expect(plateStage(900, 0).veg).toBe(false));
  it('reads plainly', () => {
    expect(plateLabel(plateStage(100, 2000))).toBe('The plate has veggies.');
    expect(plateLabel(plateStage(2300, 2000))).toBe('The plate has veggies, protein and a carb, plus 1 extra item.');
    expect(plateLabel(plateStage(0, 2000))).toBe('The plate is empty so far.');
  });
});

describe('colour-in rows and the tape', () => {
  it.each([[36, 290, 1], [18, 72, 3], [0, 28, 0], [400, 290, 10], [5, 0, 0]])('%i of %i → %i', (a, t, n) => expect(tenths(a, t)).toBe(n));
  it.each([[127, 100, 123.8, 0.12], [127, 100, 130, 0], [127, 100, 95, 1], [100, 100, 100, 1]])('start %i goal %i now %i', (s, g, n, want) => expect(tapeShare(s, g, n)).toBeCloseTo(want, 2));
});

describe('month page', () => {
  it('November 2026 starts on a Sunday and has 30 days', () => {
    const m = monthCells(2026, 10);
    expect(m.blanks).toBe(0);
    expect(m.days).toHaveLength(30);
    expect(m.days[29]).toBe('2026-11-30');
  });
  it('December 2026 starts on a Tuesday; February 2028 has 29 days', () => {
    expect(monthCells(2026, 11).blanks).toBe(2);
    expect(monthCells(2028, 1).days).toHaveLength(29);
  });
});

describe('calendar index', () => {
  const es = [{ id: 1, date: '2026-11-30' }, { id: 5, date: '2026-11-30' }, { id: 2, date: '2026-10-02' }, { id: 3, date: '2027-01-04' }];
  it('keeps every weigh-in of a day, newest first; a photo on any of them counts', () => {
    const ix = calendarIndex(es, new Set([1]), '2026-12-01');
    expect(ix.byDay.get('2026-11-30')!.map((e) => e.id)).toEqual([5, 1]);
    expect(ix.hasPhoto('2026-11-30')).toBe(true);
    expect(ix.hasPhoto('2026-10-02')).toBe(false);
  });
  it('months reach from the earliest to the latest of today and any weigh-in', () => {
    const ix = calendarIndex(es, new Set(), '2026-12-01');
    expect([ix.first, ix.last]).toEqual([2026 * 12 + 9, 2027 * 12 + 0]);
  });
});
