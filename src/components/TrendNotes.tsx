import { fitTrend, fourWeekText, goalText, paceText } from '../lib/trend';

/**
 * The lines above the weight chart (workflow 36): the trend's pace, and on 30 days or more a rough goal range in
 * months, or a plain reason why there isn't one. A guess from the weigh-ins shown; nothing about doses.
 */
export function TrendNotes({ points, fitPoints, unit, goal }: { points: { date: string; value: number }[]; fitPoints?: { date: string; value: number }[]; unit: string; goal?: number }) {
  const fit = fitTrend(fitPoints ?? points);
  const pace = paceText(fit, unit);
  // Every range, 7 days included, from the weigh-ins there are (workflow 37).
  const goalLine = goalText(fit, points.at(-1)?.value, goal, unit, new Date());
  const soon = fourWeekText(fit, unit, new Date());
  if (!pace && !goalLine && !soon) return null;
  return (
    <>
      {pace && <p className="text-pencil">{pace}</p>}
      {soon && <p className="text-pen">{soon}</p>}
      {goalLine && <p className="font-script text-[22px] leading-tight">{goalLine}</p>}
    </>
  );
}
