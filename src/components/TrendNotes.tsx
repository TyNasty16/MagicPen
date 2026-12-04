import { curveFit, fourWeekText, fitTrend, goalText, paceText, type ChartStyle } from '../lib/trend';

/**
 * The two short lines above the weight chart (workflows 36–37, change 40): the pace of the curved trend, then where it
 * would be in 4 weeks and the goal date. The full explanation is in the "?" key. A guess from the weigh-ins there are;
 * nothing about doses.
 */
export function TrendNotes({ points, fitPoints, unit, goal, style }: { points: { date: string; value: number }[]; fitPoints?: { date: string; value: number }[]; unit: string; goal?: number; style: ChartStyle }) {
  const src = fitPoints ?? points;
  const curve = curveFit(src, style.bw); // the pace and 4-week point follow the curve
  const straight = fitTrend(src); // the goal date stays on the straight fit, so it does not jump as the curve moves
  const top = paceText(curve, unit)?.replace('trend about', 'about') ?? null;
  const bottom = [fourWeekText(curve, unit, new Date(), style.horizonDays), goalText(straight, points.at(-1)?.value, goal, unit, new Date())].filter(Boolean).join(' · ');
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return (
    <>
      {top && <p className="text-pencil">{cap(top)}</p>}
      {bottom && <p className="font-script text-[21px] leading-tight">{cap(bottom)}</p>}
    </>
  );
}
