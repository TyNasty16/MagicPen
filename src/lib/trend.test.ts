import { describe, expect, it } from 'vitest';
import { fitTrend, forecastBand, forecastReady, fourWeekText, goalText, horizonFor, lookAheadDays, paceText } from './trend';

const series = (days: number, start: number, perDay: number, wiggle = 0) =>
  Array.from({ length: days / 2 + 1 }, (_, i) => {
    const d = new Date(2026, 10, 1 + i * 2);
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { date, value: Math.round((start + perDay * i * 2 + (i % 2 ? wiggle : -wiggle)) * 10) / 10 };
  });
const today = new Date(2026, 11, 2);

describe('weight trend (workflow 36)', () => {
  it('fits the slope and gives a weekly pace', () => {
    const fit = fitTrend(series(30, 278, -0.17, 0.4))!;
    expect(fit.slope * 7).toBeCloseTo(-1.19, 1);
    expect(paceText(fit, 'lb')).toBe('trend about −1.2 lb a week');
  });
  it('says flat when barely moving, and needs 3 weigh-ins over 2+ days', () => {
    expect(paceText(fitTrend(series(30, 200, 0.001)), 'lb')).toBe('trend about flat');
    expect(fitTrend(series(2, 200, -1))).toBeNull();
    expect(paceText(fitTrend(series(4, 200, -0.1)), 'lb')).toBe('trend about −0.7 lb a week'); // from what exists (workflow 37)
  });
  it('is ready for a forecast as soon as a trend can be fitted (workflow 37)', () => {
    expect(forecastReady(fitTrend(series(4, 200, -0.1)))).toBe(true);
    expect(forecastReady(fitTrend(series(2, 200, -0.1)))).toBe(false);
  });
  it('widens the band for a short history', () => {
    const short = forecastBand(fitTrend(series(4, 200, -0.1))!, today.getTime(), 0.5)[0];
    const long = forecastBand(fitTrend(series(30, 200, -0.1))!, today.getTime(), 0.5)[0];
    expect(short.hi - short.lo).toBeGreaterThan(long.hi - long.lo);
  });
  it('widens the band with time and keeps a minimum width', () => {
    const band = forecastBand(fitTrend(series(30, 200, -0.1))!, today.getTime(), 0.5);
    expect(band[0].hi - band[0].lo).toBeCloseTo(1, 5);
    expect(band.at(-1)!.hi - band.at(-1)!.lo).toBeCloseTo(2, 5);
  });
  it('gives a month range for the goal, or a plain reason why not', () => {
    const fit = fitTrend(series(30, 278, -0.17, 0.4));
    expect(goalText(fit, 272.9, 260, 'lb', today)).toMatch(/^goal \(260 lb\) around \w{3} 2027( \(\w{3} 20\d\d – \w{3} 2027\))?$/);
    expect(goalText(fit, 272.9, 220.5, 'lb', today)).toMatch(/^goal \(220\.5 lb\) around \w{3} 2027 \(\w{3} 2027 – \w{3} 2028\)$/);
    expect(goalText(fit, 500, 220.5, 'lb', today)).toBe('goal (220.5 lb) over 3 years away at this pace');
    expect(goalText(fit, 219, 220.5, 'lb', today)).toBe('at or below your goal');
    expect(goalText(fitTrend(series(30, 200, 0.05)), 205, 190, 'lb', today)).toBe('no goal date while the trend isn’t heading down');
    expect(goalText(fitTrend(series(2, 200, -0.2)), 198, 190, 'lb', today)).toBe('log a few more weigh-ins for a goal date');
    expect(goalText(fitTrend(series(6, 200, -1)), 194, 150, 'lb', today)).toBe('goal date once your trend settles');
    expect(goalText(fitTrend(series(6, 100, -0.4)), 97.6, 80, 'kg', today)).toBe('goal date once your trend settles');
    expect(fourWeekText(fitTrend(series(6, 200, -1)), 'lb', today)).toBeNull(); // no dated number while settling
    expect(goalText(fitTrend(series(10, 200, -0.2)), 198, 190, 'lb', today)).toMatch(/^goal \(190 lb\) around/);
    expect(goalText(fit, 272.9, undefined, 'lb', today)).toBeNull();
  });
  it('gives the 4-week point with a date, only when ready', () => {
    expect(fourWeekText(fitTrend(series(30, 278, -0.17)), 'lb', today)).toMatch(/^Dec 30: about \d+(\.\d)? lb$/);
    expect(fourWeekText(fitTrend(series(2, 278, -0.17)), 'lb', today)).toBeNull();
  });
  it('looks ahead as far as the range, capped at 4 weeks (workflow 38)', () => {
    const fit = fitTrend(series(30, 278, -0.17))!;
    for (const [range, days, last] of [['7d', 7, 'Dec 9'], ['30d', 28, 'Dec 30'], ['90d', 28, 'Dec 30'], ['all', 28, 'Dec 30']] as const) {
      expect(horizonFor(range)).toBe(days);
      const band = forecastBand(fit, today.getTime(), 0.5, days);
      expect(Math.round((band.at(-1)!.t - today.getTime()) / 864e5)).toBe(days);
      expect(fourWeekText(fit, 'lb', today, days)).toMatch(new RegExp(`^${last}: about`));
    }
  });
  it('looks no further ahead than the history (workflow 39)', () => {
    expect(lookAheadDays(fitTrend(series(8, 278, -0.3))!, 28)).toBe(8);
    expect(lookAheadDays(fitTrend(series(60, 278, -0.17))!, 28)).toBe(28);
    expect(lookAheadDays(fitTrend(series(60, 278, -0.17))!, 7)).toBe(7);
    expect(fourWeekText(fitTrend(series(8, 278, -0.3)), 'lb', today, 28)).toMatch(/^Dec 10: about/);
    for (const days of [7, 9, 13, 28]) {
      const band = forecastBand(fitTrend(series(30, 278, -0.17))!, today.getTime(), 0.5, days);
      expect(Math.round((band.at(-1)!.t - today.getTime()) / 864e5)).toBe(days); // the dotted end matches the dated line
    }
  });
  it('never mentions doses', () => {
    const fit = fitTrend(series(30, 278, -0.17));
    expect([paceText(fit, 'lb'), goalText(fit, 272.9, 260, 'lb', today)].join(' ')).not.toMatch(/dose|mg/i);
  });
});
