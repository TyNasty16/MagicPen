import { miniGoals, nextMini } from '../lib/miniGoals';
import { filterRange } from '../lib/range';
import { chartStyleFor, steep, trendNotes } from '../lib/trend';
import { displayWeight, weightUnit, type UnitSystem } from '../lib/units';

/**
 * Mini goals on Home (workflow 57, mockup B): only the next checkpoint (every 5% of the start weight, rounded, ending at
 * the goal), with a ~date if the current pace continued and a link to all of them on Body's tape; then Body's own pace
 * and goal lines, built the same way as Body's default 90-day view so the two pages agree. No praise, no pop-ups.
 */
export default function MiniGoals({ daily, startKg, goalKg, units }: { daily: { date: string; kg: number }[]; startKg?: number; goalKg?: number; units: UnitSystem }) {
  const latest = daily.at(-1);
  const today = new Date(); // the same clock as Body, so the shared lines read the same
  if (startKg === undefined || goalKg === undefined || !latest) return null;
  const unit = weightUnit(units);
  const show = (kg: number) => displayWeight(kg, units);
  const goal = show(goalKg);
  const style = chartStyleFor('90d');
  const points = filterRange(daily.map((d) => ({ date: d.date, value: show(d.kg) })), '90d', today);
  const notes = trendNotes(points, undefined, unit, goal, style, today);
  const current = show(latest.kg);
  // ~dates follow the same straight fit and the same rules as Body's goal date (no date while it isn't heading down or is too steep).
  const fit = notes.straight;
  const items = miniGoals({ start: show(startKg), goal, current, perDay: fit?.slope ?? null, noDates: !fit || steep(fit, unit), today });
  if (items.length === 0) return null;
  const { next, reached, total } = nextMini(items);
  const goalItem = items[items.length - 1];

  return (
    <div className="mt-4">
      {next ? (
        <>
          <p className="font-script text-[22px] leading-tight text-pen">next {next.goal ? 'goal' : 'mini goal'} <b>{next.value}</b> {unit} · {(current - next.value).toFixed(1)} to go</p>
          <p className="font-hand text-[14px] text-pencil">
            {next.dateText === 'no estimate yet' ? 'no estimate yet' : `${next.dateText} if this pace continued`} · {reached} of {total} reached ·{' '}
            <a href="#/weight?from=home" className="-my-3 inline-block py-3 text-ink-blue underline">all on Body →</a>
          </p>
        </>
      ) : (
        <p className="font-script text-[22px] leading-tight text-pen">
          goal {goalItem.value} {unit} reached ✓ ·{' '}
          <a href="#/weight?from=home" className="-my-3 inline-block py-3 font-hand text-[14px] text-ink-blue underline">all on Body →</a>
        </p>
      )}
      {notes.top && <p className="mt-2 text-pencil">{notes.top}</p>}
      {notes.bottom && <p className="font-script text-[21px] leading-tight">{notes.bottom}</p>}
    </div>
  );
}
