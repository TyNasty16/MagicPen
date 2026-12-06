import { describe, expect, it } from 'vitest';
import { change, weekChange, weekLabel } from './weekChange';

const w = (date: string, kg: number) => ({ date, kg });

describe('weekChange', () => {
  it('compares with exactly 7 days back', () => {
    const c = weekChange([w('2026-12-01', 85.9), w('2026-12-08', 85.3)])!;
    expect(c.diffKg).toBeCloseTo(-0.6);
    expect(c.days).toBe(7);
    expect(weekLabel(c)).toBe('this week');
  });
  it('accepts the 5 and 9 day edges', () => {
    expect(weekChange([w('2026-12-03', 86), w('2026-12-08', 85)])?.days).toBe(5);
    expect(weekChange([w('2026-11-29', 86), w('2026-12-08', 85)])?.days).toBe(9);
  });
  it('hides at 4 and 10 days', () => {
    expect(weekChange([w('2026-12-04', 86), w('2026-12-08', 85)])).toBeUndefined();
    expect(weekChange([w('2026-11-28', 86), w('2026-12-08', 85)])).toBeUndefined();
  });
  it('picks the weigh-in closest to 7 days', () => {
    const c = weekChange([w('2026-11-29', 90), w('2026-11-30', 88), w('2026-12-03', 87), w('2026-12-08', 85)])!;
    expect(c.fromDate).toBe('2026-11-30');
    expect(weekLabel(c)).toBe('since Mon'); // 30 Nov 2026 is a Monday
  });
  it('needs two weigh-ins', () => {
    expect(weekChange([w('2026-12-08', 85)])).toBeUndefined();
    expect(weekChange([])).toBeUndefined();
  });
  it('sorts unsorted input', () => {
    expect(weekChange([w('2026-12-08', 85), w('2026-12-01', 86)])?.diffKg).toBeCloseTo(-1);
  });
  it('reports zero change', () => {
    expect(weekChange([w('2026-12-01', 85), w('2026-12-08', 85)])?.diffKg).toBe(0);
  });
  it('works across a month end', () => {
    const c = weekChange([w('2026-10-28', 86), w('2026-11-04', 85.5)])!;
    expect(c.days).toBe(7);
    expect(c.diffKg).toBeCloseTo(-0.5);
  });
});

describe('change', () => {
  it('shows a loss with minus and down arrow', () => {
    expect(change(-10, 'imperial')).toEqual({ dir: -1, text: '−22 lb ↓', spoken: 'down 22 pounds' });
  });
  it('shows a gain with plus and up arrow, in kg for metric', () => {
    expect(change(1.4, 'metric')).toEqual({ dir: 1, text: '+1.4 kg ↑', spoken: 'up 1.4 kilograms' });
  });
  it('treats a change that rounds to 0 as no change', () => {
    expect(change(0.01, 'metric')).toMatchObject({ dir: 0, text: '', spoken: 'no change' });
  });
});
