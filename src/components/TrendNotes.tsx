import { fitTrend, fourWeekText, goalText, paceText } from '../lib/trend';

/**
 * The two short lines above the weight chart (workflows 36–37, shortened at the owner's ask): what changed and the
 * pace, then where the trend would be in 4 weeks and the goal date. The full explanation is in the "?" key.
 * A guess from the weigh-ins there are; nothing about doses.
 */
export function TrendNotes({ changeLine, points, fitPoints, unit, goal, horizonDays }: { changeLine?: string | null; points: { date: string; value: number }[]; fitPoints?: { date: string; value: number }[]; unit: string; goal?: number; horizonDays?: number }) {
  const fit = fitTrend(fitPoints ?? points);
  const pace = paceText(fit, unit);
  const top = [changeLine, pace?.replace('trend about', 'about')].filter(Boolean).join(' · ');
  const bottom = [fourWeekText(fit, unit, new Date(), horizonDays), goalText(fit, points.at(-1)?.value, goal, unit, new Date())].filter(Boolean).join(' · ');
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return (
    <>
      {top && <p className="text-pencil">{cap(top)}</p>}
      {bottom && <p className="font-script text-[21px] leading-tight">{cap(bottom)}</p>}
    </>
  );
}
