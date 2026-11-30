import WaterGlass from './WaterGlass';
import { useState } from 'react';
import UndoChip from './UndoChip';
import { addWater, deleteWater } from '../db/db';
import { announceFill, undoFill } from '../lib/fillEvents';
import { fillState, loadShakerMemory, WATER_GLASS_KEY } from '../lib/shaker';
import { bonusCupMl, waterAmount, waterStep, waterUnit } from '../lib/water';
import type { UnitSystem } from '../lib/units';

/** Home's water tile (workflow 17): the glass fills toward the day's target; the quick-add button stays below it. */
export default function WaterTile({ ml, targetMl, units, today }: { ml: number; targetMl: number; units: UnitSystem; today: string }) {
  // Still: the fill pop-up does the pouring (workflow 20). This only reads the remembered state; it never writes it.
  const state = fillState(today, Math.round(ml), Math.round(targetMl), loadShakerMemory(WATER_GLASS_KEY), bonusCupMl(units));
  const reachedShown = state.reached;
  const amount = waterAmount(ml, units), of = `of ${waterAmount(targetMl, units)} ${waterUnit(units)}`;
  const quick = waterStep(units);
  const [last, setLast] = useState<{ tap: number; id?: number }>({ tap: 0 });
  // From the second bonus cup on, a quiet count (workflow 18); shown once the goal moment has played.
  const cupLabel = state.reached && state.cups >= 1 ? `Bonus cup ${state.cups + 1}` : '';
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
          <WaterGlass from={state.level} level={state.level} play="none" />
        </div>
      </div>
      <button type="button" aria-label={`Add ${quick.amount} water`} onClick={() => { announceFill('water'); const tap = Date.now(); setLast({ tap }); void addWater(today, quick.ml).then((id) => setLast((l) => (l.tap === tap ? { tap, id } : l))); }} className="mt-2.5 min-h-11 w-full rounded-2xl border border-line font-semibold text-accent">
        + {quick.amount}
      </button>
      <UndoChip tap={last.tap} text={`Added ${quick.amount}`} onUndo={() => { if (last.id === undefined) return false; undoFill('water'); void deleteWater(last.id); return true; }} />
    </section>
  );
}
