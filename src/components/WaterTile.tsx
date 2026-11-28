import { useEffect, useRef, useState } from 'react';
import WaterGlass from './WaterGlass';
import { addWater } from '../db/db';
import { fillState, loadShakerMemory, saveShakerMemory, WATER_GLASS_KEY, type ShakerState } from '../lib/shaker';
import { bonusCupMl, waterAmount, waterStep, waterUnit } from '../lib/water';
import type { UnitSystem } from '../lib/units';

/** Home's water tile (workflow 17): the glass fills toward the day's target; the quick-add button stays below it. */
export default function WaterTile({ ml, targetMl, units, today }: { ml: number; targetMl: number; units: UnitSystem; today: string }) {
  const total = Math.round(ml), target = Math.round(targetMl);
  const key = `${today}|${total}|${target}|${units}`;
  const handled = useRef<string>();
  const cup = bonusCupMl(units);
  const [state, setState] = useState<ShakerState>(() => fillState(today, total, target, loadShakerMemory(WATER_GLASS_KEY), cup));
  const [settledKey, setSettledKey] = useState<string>();
  // Work out (and remember) what to show once per change, so the pour plays once and not on every visit.
  useEffect(() => {
    if (handled.current === key) return;
    handled.current = key;
    const s = fillState(today, total, target, loadShakerMemory(WATER_GLASS_KEY), cup);
    saveShakerMemory(s.next, WATER_GLASS_KEY);
    setState((cur) => (cur.play === s.play && cur.from === s.from && cur.level === s.level && cur.reached === s.reached && cur.cups === s.cups ? cur : s));
  }, [key, today, total, target, cup]);
  const reachedShown = state.reached && (state.play !== 'goal' || settledKey === key);
  const amount = waterAmount(ml, units), of = `of ${waterAmount(targetMl, units)} ${waterUnit(units)}`;
  const quick = waterStep(units);
  // From the second bonus cup on, a quiet count (workflow 18); shown once the goal moment has played.
  const cupLabel = reachedShown && state.cups >= 1 ? `Bonus cup ${state.cups + 1}` : '';
  return (
    <section className="rounded-card bg-surface p-4 shadow-soft" aria-label="Water">
      <h2 className="mb-1 text-xs font-semibold uppercase tracking-[0.07em] text-muted">Water</h2>
      {/* What a screen reader hears, and announced when the amount changes; the drawing below is decoration. */}
      <p className="sr-only" aria-live="polite">{`Water ${amount} ${of}.${state.reached ? ' Goal reached.' : ''}${cupLabel ? ` ${cupLabel}.` : ''}`}</p>
      <div aria-hidden>
        <div className="flex items-end justify-between gap-1">
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none font-semibold whitespace-nowrap">{amount}</p>
            <p className="mt-1 text-xs whitespace-nowrap text-muted">{of}</p>
            <p className={`mt-1 text-xs font-semibold whitespace-nowrap text-[#3b7a57] ${reachedShown ? '' : 'invisible'}`}>Goal reached ✓</p>
            <p className={`mt-0.5 text-xs whitespace-nowrap text-muted ${cupLabel ? '' : 'invisible'}`}>{cupLabel || 'Bonus cup'}</p>
          </div>
          <WaterGlass from={state.from} level={state.level} play={state.play} onSettled={() => setSettledKey(key)} />
        </div>
      </div>
      <button type="button" aria-label={`Add ${quick.amount} water`} onClick={() => addWater(today, quick.ml)} className="mt-2.5 min-h-11 w-full rounded-2xl border border-line font-semibold text-accent">
        + {quick.amount}
      </button>
    </section>
  );
}
