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

import { labelLook, stickyLook } from './tapeStyle';

describe('sticky and label looks (workflow 35)', () => {
  const words = ['next injection', 'Visit tomorrow', 'Weekly weigh-in', 'Set up your profile', 'now', 'lost', 'to goal', 'x'.repeat(30), ''];
  it('are the same for the same words and never undefined', () => {
    for (const w of words) {
      expect(stickyLook(w)).toEqual(stickyLook(w));
      expect(Object.values(stickyLook(w)).every((v) => v !== undefined)).toBe(true);
      expect(Object.values(labelLook(w)).every((v) => v !== undefined)).toBe(true);
    }
  });
  it('use both decorations and only the four papers', () => {
    const many = Array.from({ length: 40 }, (_, i) => stickyLook(`note ${i}`));
    expect(new Set(many.map((l) => l.extra)).size).toBe(2);
    for (const l of many) expect(['#fff3b8', '#f9e6c8', '#f6dfd6', '#f0f0d4']).toContain(l.shade);
  });
  it('vary between notes and stay small', () => {
    expect(new Set(words.map((w) => JSON.stringify(stickyLook(w)))).size).toBeGreaterThan(3);
    for (const w of words) {
      expect(Math.abs(stickyLook(w).tilt)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(labelLook(w).tilt)).toBeLessThanOrEqual(3);
    }
  });
});
