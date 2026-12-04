import { describe, expect, it } from 'vitest';
import { fitTrend, forecastBand, forecastReady, fourWeekText, goalText, paceText } from './trend';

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
    expect(paceText(fitTrend(series(4, 200, -1)), 'lb')).toBeNull(); // under a week: no weekly pace
  });
  it('is ready for a forecast only with 3 weeks and 6 weigh-ins', () => {
    expect(forecastReady(fitTrend(series(14, 200, -0.1)))).toBe(false);
    expect(forecastReady(fitTrend(series(30, 200, -0.1)))).toBe(true);
  });
  it('widens the band with time and keeps a minimum width', () => {
    const band = forecastBand(fitTrend(series(30, 200, -0.1))!, today.getTime(), 0.5);
    expect(band[0].hi - band[0].lo).toBeCloseTo(1, 5);
    expect(band.at(-1)!.hi - band.at(-1)!.lo).toBeCloseTo(2, 5);
  });
  it('gives a month range for the goal, or a plain reason why not', () => {
    const fit = fitTrend(series(30, 278, -0.17, 0.4));
    expect(goalText(fit, 272.9, 260, 'lb', today)).toMatch(/^At this pace, your goal \(260 lb\) is around \w{3} 2027( \(\w{3} 20\d\d – \w{3} 2027\))?\.$/);
    expect(goalText(fit, 272.9, 220.5, 'lb', today)).toMatch(/^At this pace, your goal \(220\.5 lb\) is around \w{3} 2027 \(\w{3} 2027 – \w{3} 2028\)\.$/);
    expect(goalText(fit, 500, 220.5, 'lb', today)).toBe('At this pace, your goal is more than 3 years away.');
    expect(goalText(fit, 219, 220.5, 'lb', today)).toBe('You’re at or below your goal weight.');
    expect(goalText(fitTrend(series(30, 200, 0.05)), 205, 190, 'lb', today)).toBe('No goal estimate right now: your trend isn’t heading down.');
    expect(goalText(fitTrend(series(10, 200, -0.2)), 198, 190, 'lb', today)).toBe('Log 3 weeks of weigh-ins to see where your trend is heading.');
    expect(goalText(fit, 272.9, undefined, 'lb', today)).toBeNull();
  });
  it('gives the 4-week point with a date, only when ready', () => {
    expect(fourWeekText(fitTrend(series(30, 278, -0.17)), 'lb', today)).toMatch(/^If this pace continued: about \d+(\.\d)? lb by Dec 30$/);
    expect(fourWeekText(fitTrend(series(10, 278, -0.17)), 'lb', today)).toBeNull();
  });
  it('never mentions doses', () => {
    const fit = fitTrend(series(30, 278, -0.17));
    expect([paceText(fit, 'lb'), goalText(fit, 272.9, 260, 'lb', today)].join(' ')).not.toMatch(/dose|mg/i);
  });
});
