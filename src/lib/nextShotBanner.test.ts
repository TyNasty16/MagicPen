import { describe, expect, it } from 'vitest';
import { nextShotBanner } from './nextShotBanner';

const dec = (d: number) => new Date(2026, 11, d);

describe('nextShotBanner', () => {
  it.each([
    [5, dec(17), 'Next shot Thu, Dec 17', 'in 5 days'],
    [2, dec(14), 'Next shot Mon, Dec 14', 'in 2 days'],
    [1, dec(13), 'Next shot Sun, Dec 13', 'tomorrow'],
    [0, dec(12), 'Shot day: today', 'Sat, Dec 12'],
    [-1, dec(11), 'Shot was due Fri, Dec 11', '1 day ago'],
    [-2, dec(10), 'Shot was due Thu, Dec 10', '2 days ago'],
  ])('%i days away', (days, date, main, small) => {
    const t = nextShotBanner(days, date, 'en-US');
    expect([t.main, t.small]).toEqual([main, small]);
    expect(t.label).toBe(`${main}, ${small}. Opens Doses.`);
    expect(t.label).not.toMatch(/\bmg\b|\bdose\b|should|missed/i);
  });
});
