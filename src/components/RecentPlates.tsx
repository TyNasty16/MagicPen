import { MEALS, whole } from '../lib/nutrition';
import { fromDayKey } from '../lib/dates';
import { plateNames, type Plate } from '../lib/plates';

const dayLabel = (day: string) => fromDayKey(day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const mealLabel = (m: Plate['meal']) => MEALS.find((x) => x.id === m)?.label ?? '';

/** "Recent plates" in Log food (workflow 68): one tap logs a whole past meal again. Text only (owner decision). */
export default function RecentPlates({ plates, onPick }: { plates: Plate[]; onPick: (p: Plate) => void }) {
  if (plates.length === 0) return null;
  return (
    <div className="mt-3">
      <p className="mb-1 text-sm font-medium" id="plates-label">Recent plates</p>
      <ul role="list" aria-labelledby="plates-label" className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
        {plates.map((p) => {
          const n = p.entries.length;
          return (
            <li key={p.key} className="w-[9.5rem] flex-none snap-start">
              <button type="button" onClick={() => onPick(p)} aria-label={`Log again: ${mealLabel(p.meal)}, ${dayLabel(p.date)}: ${p.entries.map((e) => e.name).join(', ')}, ${whole(p.kcal)} kcal`}
                className="flex h-full min-h-11 w-full flex-col items-start border-[1.5px] border-[#7a6a5c] bg-[#fffdf8] px-2.5 py-2 text-left text-sm leading-snug">
                <span className="font-bold">{mealLabel(p.meal)} · {dayLabel(p.date)}</span>
                <span className="line-clamp-3">{plateNames(p)}</span>
                <span className="mt-auto pt-0.5 text-xs text-pencil">{n} {n === 1 ? 'food' : 'foods'} · {whole(p.kcal)} kcal</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
