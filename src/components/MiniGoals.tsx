import { miniGoals } from '../lib/miniGoals';
import { filterRange } from '../lib/range';
import { chartStyleFor, steep, trendNotes } from '../lib/trend';
import { displayWeight, weightUnit, type UnitSystem } from '../lib/units';

/**
 * Mini goals on Home (workflow 56, mockup B2): checkpoints every 5% of the start weight, rounded, ending at the goal,
 * with a ~date if the current pace continued; then Body's own pace and goal lines, built the same way as Body's default
 * 90-day view so the two pages agree. No praise, no pop-ups. Nothing without a start and a goal below it.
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
  const next = items.find((g) => g.state === 'next');
  const label = items.map((g) => `${g.goal ? 'goal ' : ''}${g.value} ${unit}, ${g.dateText}`).join('; ');

  return (
    <div className="mt-4">
      <p className="sr-only">{`Mini goals, every 5% of your start weight: ${label}.`}</p>
      <ol aria-hidden className="flex flex-wrap items-start gap-x-1 gap-y-3">
        {items.map((g, i) => (
          <li key={g.value} className="flex items-start">
            {i > 0 && <span className="mt-[13px] mr-1 w-2.5 border-t-[1.5px] border-dashed border-pencil" />}
            <span className="flex min-w-[52px] flex-col items-center">
              <span className={`grid place-items-center rounded-full border-pen font-script text-lg ${g.goal ? 'size-[34px]' : 'size-[26px]'} ${g.state === 'next' ? 'border-[2.5px]' : 'border-[1.5px]'} ${g.state === 'reached' ? 'bg-tape-sage' : ''}`}>
                {g.state === 'reached' ? '✓' : g.goal ? '★' : ''}
              </span>
              <span className={`font-hand text-[14px] ${g.state === 'next' ? 'font-bold text-pen' : 'text-pencil'}`}>{g.value}{g.goal ? ' goal' : ''}</span>
              <span className="font-hand text-[13px] text-pen">{g.dateText}</span>
            </span>
          </li>
        ))}
      </ol>
      {next && <p className="mt-2 font-script text-[22px] leading-tight text-pen">next {next.value} {unit} · {(current - next.value).toFixed(1)} to go</p>}
      <p className="font-hand text-[14px] text-pencil">~ dates are a guess if this pace continued</p>
      {notes.top && <p className="mt-2 text-pencil">{notes.top}</p>}
      {notes.bottom && <p className="font-script text-[21px] leading-tight">{notes.bottom}</p>}
    </div>
  );
}
