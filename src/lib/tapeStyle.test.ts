import { describe, expect, it } from 'vitest';
import { tapeLook } from './tapeStyle';

describe('tape look (workflow 32)', () => {
  it('is the same for the same words', () => {
    expect(tapeLook('Weight')).toEqual(tapeLook('Weight'));
  });
  it('differs between headings', () => {
    const looks = ['Weight', 'Trend', 'Weigh-ins', 'Calories', 'Protein', 'History'].map((t) => JSON.stringify(tapeLook(t)));
    expect(new Set(looks).size).toBeGreaterThan(3);
  });
  it('keeps the tilt small and the padding roomy', () => {
    for (const t of ['A', 'Weight', 'Days after injection']) {
      const l = tapeLook(t);
      expect(Math.abs(l.tiltDelta)).toBeLessThanOrEqual(1);
      expect(l.padX).toBeGreaterThanOrEqual(12);
      expect(l.torn.startsWith('polygon(')).toBe(true);
    }
  });
});

describe('tape look for any words', () => {
  it('never fails, whatever the heading', () => {
    for (const t of ['About Steady', 'Milestones', 'Reset all data', 'Units', 'Medicine', 'About you', 'Daily targets', 'Trend', 'Weigh-ins', 'Period', 'x'.repeat(40)]) {
      expect(() => tapeLook(t)).not.toThrow();
      expect(tapeLook(t).torn).not.toContain('undefined');
    }
  });
});
