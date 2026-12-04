// The weight chart's trend (workflow 36): a straight line through the weigh-ins in the chosen range, where it would go
// over the next 4 weeks if the same pace continued, and a rough goal range in months. Facts and maths only: it never
// says anything about doses, and it calls itself a guess.
import { fromDayKey } from './dates';

const DAY = 864e5;
export const FORECAST_DAYS = 28;
/** How far ahead the chart looks (workflow 38): as far as the range looks back, capped at 4 weeks (owner). */
export const horizonFor = (range: string) => (range === '7d' ? 7 : FORECAST_DAYS);
/** The guess looks no further ahead than the history it comes from (workflow 39): 8 days of weigh-ins, 8 days ahead. */
export const lookAheadDays = (fit: TrendFit, cap: number) => Math.min(cap, Math.max(2, Math.round(fit.spanDays)));

export interface TrendFit { slope: number; at: (t: number) => number; sd: number; n: number; spanDays: number }
export interface TrendPointIn { date: string; value: number }

const dayNum = (date: string) => Math.round(fromDayKey(date).getTime() / DAY);

/** Least-squares line through the points (value per day). Null with fewer than 3 weigh-ins or under 2 days. */
export function fitTrend(points: TrendPointIn[]): TrendFit | null {
  const xs = points.map((p) => dayNum(p.date)), ys = points.map((p) => p.value);
  const n = xs.length;
  if (n < 3) return null;
  const spanDays = Math.max(...xs) - Math.min(...xs);
  if (spanDays < 2) return null;
  const mx = xs.reduce((a, x) => a + x, 0) / n, my = ys.reduce((a, y) => a + y, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx;
  const at = (t: number) => my + slope * (Math.round(t / DAY) - mx); // whole days, as the fit, in any time zone
  const sd = Math.sqrt(xs.reduce((a, x, i) => a + (ys[i] - (my + slope * (x - mx))) ** 2, 0) / Math.max(1, n - 2));
  return { slope, at, sd, n, spanDays };
}

/** A forecast shows as soon as a trend can be fitted (workflow 37, owner: build off what exists, no 3-week wait). */
export const forecastReady = (fit: TrendFit | null): fit is TrendFit => !!fit;
/** A very steep early pace (often water weight in the first days): no dated numbers, only the wide band (workflow 37). */
export const steep = (fit: TrendFit, unit: string) => -fit.slope * 7 > (unit === 'kg' ? 2.3 : 5);
/** Under 3 weeks the chart says how many days the guess is based on. */
export const SHORT_HISTORY_DAYS = 21;

/**
 * The "maybe" band, from today out 4 weeks: about 80% of weigh-ins fall inside today's width, and it widens with time.
 * A short or sparse history widens it more (workflow 37), because early guesses move more.
 */
export function forecastBand(fit: TrendFit, todayMs: number, minHalf: number, horizonDays = FORECAST_DAYS): { t: number; mid: number; lo: number; hi: number }[] {
  const stepDays = horizonDays % 2 === 0 && horizonDays > 7 ? 2 : 1; // the last point always lands on the horizon
  const base = Math.max(minHalf, 1.28 * fit.sd) * Math.max(1, Math.sqrt(14 / fit.spanDays)) * Math.max(1, Math.sqrt(6 / fit.n));
  const out = [];
  for (let k = 0; k <= horizonDays; k += stepDays) {
    const t = todayMs + k * DAY, mid = fit.at(t), half = base * (1 + k / FORECAST_DAYS);
    out.push({ t, mid, lo: mid - half, hi: mid + half });
  }
  return out;
}

const r1 = (v: number) => Math.round(v * 10) / 10;
/** "trend about −1.2 lb a week", or "trend about flat" under 0.1 a week either way. */
export function paceText(fit: TrendFit | null, unit: string): string | null {
  if (!fit) return null;
  const w = r1(fit.slope * 7);
  if (Math.abs(w) < 0.1) return 'trend about flat';
  return `trend about ${w > 0 ? '+' : '−'}${Math.abs(w).toFixed(1)} ${unit} a week`;
}

const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

/**
 * The goal line above the chart: the most likely month, then the range from the pace ±20% (owner, 2026-12-04: a date
 * reads better than "more than a year"). Months only, never a single day; a plain line past 3 years.
 */
export function goalText(fit: TrendFit | null, latest: number | undefined, goal: number | undefined, unit: string, today: Date): string | null {
  if (goal === undefined || latest === undefined) return null;
  if (latest <= goal) return 'at or below your goal';
  if (!forecastReady(fit)) return 'log a few more weigh-ins for a goal date';
  const perWeek = fit.slope * 7;
  if (perWeek > -0.1) return 'no goal date while the trend isn’t heading down';
  if (steep(fit, unit)) return 'goal date once your trend settles';
  const weeks = (rate: number) => (latest - goal) / rate;
  const soon = weeks(-perWeek * 1.2), late = weeks(-perWeek * 0.8);
  const likely = weeks(-perWeek);
  if (likely * 7 > 3 * 365) return `goal (${goal} ${unit}) over 3 years away at this pace`;
  const at = (w: number) => new Date(today.getTime() + w * 7 * DAY);
  const m = month(at(likely)), a = month(at(soon)), b = month(at(late));
  return `goal (${goal} ${unit}) around ${m}${a === b ? '' : ` (${a} – ${b})`}`;
}

/** "Jan 1: about 268.1 lb" — where the trend line ends, 4 weeks from today (short form, owner 2026-12-04). */
export function fourWeekText(fit: TrendFit | null, unit: string, today: Date, horizonDays = FORECAST_DAYS): string | null {
  if (!forecastReady(fit) || steep(fit, unit)) return null;
  const end = new Date(today.getTime() + lookAheadDays(fit, horizonDays) * DAY);
  return `${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: about ${r1(fit.at(end.getTime()))} ${unit}`;
}
