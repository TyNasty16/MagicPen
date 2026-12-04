import { fitTrend, fourWeekText, goalText, paceText } from '../lib/trend';
import type { Range } from '../lib/range';

/**
 * The lines above the weight chart (workflow 36): the trend's pace, and on 30 days or more a rough goal range in
 * months, or a plain reason why there isn't one. A guess from the weigh-ins shown; nothing about doses.
 */
export function TrendNotes({ points, range, unit, goal }: { points: { date: string; value: number }[]; range: Range; unit: string; goal?: number }) {
  const fit = fitTrend(points);
  const pace = paceText(fit, unit);
  const goalLine = range === '7d' ? null : goalText(fit, points.at(-1)?.value, goal, unit, new Date());
  const soon = range === '7d' ? null : fourWeekText(fit, unit, new Date());
  if (!pace && !goalLine && !soon) return null;
  return (
    <>
      {pace && <p className="text-pencil">{pace}</p>}
      {soon && <p className="text-pen">{soon}</p>}
      {goalLine && <p className="font-script text-[22px] leading-tight">{goalLine}</p>}
    </>
  );
}
