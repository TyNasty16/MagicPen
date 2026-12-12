import { trendNotes, type ChartStyle } from '../lib/trend';

/**
 * The two short lines above the weight chart (workflows 36–37, change 40): the pace of the curved trend, then where it
 * would be in 4 weeks and the goal date. The full explanation is in the "?" key. A guess from the weigh-ins there are;
 * nothing about doses. Home shows the same lines under the mini goals (workflow 56).
 */
export function TrendNotes({ points, fitPoints, unit, goal, style }: { points: { date: string; value: number }[]; fitPoints?: { date: string; value: number }[]; unit: string; goal?: number; style: ChartStyle }) {
  const { top, bottom } = trendNotes(points, fitPoints, unit, goal, style, new Date());
  return (
    <>
      {top && <p className="text-pencil">{top}</p>}
      {bottom && <p className="font-script text-[21px] leading-tight">{bottom}</p>}
    </>
  );
}
