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
    <section aria-label="Water">
      {/* What a screen reader hears, and announced when the amount changes; the drawing below is decoration. */}
      <p className="sr-only" aria-live="polite">{`Water ${amount} ${of}.${state.reached ? ' Goal reached.' : ''}${cupLabel ? ` ${cupLabel}.` : ''}`}</p>
      <div className="flex items-end gap-2">
        <span aria-hidden><WaterGlass from={state.level} level={state.level} play="none" width={54} ink /></span>
        <div className="min-w-0 pb-1">
          <p aria-hidden className="font-script text-[28px] leading-none font-bold whitespace-nowrap">{amount}<span className="text-lg font-medium"> / {of.replace(/^of /, '')}</span></p>
          <p aria-hidden className="font-script text-lg">water</p>
          {/* One kept line (workflow 31): "goal reached", with the Undo line written over it for 5 s after a tap. */}
          <div className="relative">
            <p aria-hidden className={`font-script text-lg text-[#3b7a57] ${reachedShown ? '' : 'invisible'}`}>{cupLabel ? cupLabel.toLowerCase() : 'goal reached ✓'}</p>
            <div className="absolute inset-0 flex items-center">
              <UndoChip inline tap={last.tap} text={`Added ${quick.amount}`} onUndo={() => { if (last.id === undefined) return false; undoFill('water'); void deleteWater(last.id); return true; }} />
            </div>
          </div>
        </div>
      </div>
      <button type="button" aria-label={`Add ${quick.amount} water`} onClick={() => { announceFill('water'); const tap = Date.now(); setLast({ tap }); void addWater(today, quick.ml).then((id) => setLast((l) => (l.tap === tap ? { tap, id } : l))); }} className="mt-2 min-h-11 w-full border-[1.5px] border-dashed border-pen text-lg">
        + {quick.amount}
      </button>
    </section>
  );
}
