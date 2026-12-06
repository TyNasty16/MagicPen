import WaterGlass from './WaterGlass';
import { useState } from 'react';
import UndoChip from './UndoChip';
import { addWater, deleteWater } from '../db/db';
import { announceFill, undoFill } from '../lib/fillEvents';
import { useHeldLevel, usePour } from '../lib/usePour';
import { fillState, loadShakerMemory, WATER_GLASS_KEY } from '../lib/shaker';
import { bonusCupMl, waterAmount, waterStep, waterUnit } from '../lib/water';
import type { UnitSystem } from '../lib/units';
import { HOME_GLASS_W } from '../lib/homeTiles';

/** Home's water tile (workflow 17): the glass fills toward the day's target; the quick-add button stays below it.
 * Water pours in right here when you tap (workflow 34); a tap during a pour starts the next pour. */
export default function WaterTile({ ml, targetMl, units, today }: { ml: number; targetMl: number; units: UnitSystem; today: string }) {
  // The host works out each pour and sends it here (workflow 34); this tile only reads the remembered state.
  const { pour, pending, done } = usePour();
  const state = fillState(today, Math.round(ml), Math.round(targetMl), loadShakerMemory(WATER_GLASS_KEY), bonusCupMl(units));
  // "Goal reached" waits until the goal moment has played in the glass.
  const reachedShown = state.reached && !pour && !pending;
  const still = useHeldLevel(state.level, pending);
  const amount = waterAmount(ml, units), of = `of ${waterAmount(targetMl, units)} ${waterUnit(units)}`;
  const quick = waterStep(units);
  const [last, setLast] = useState<{ tap: number; id?: number }>({ tap: 0 });
  // From the second bonus cup on, a quiet count (workflow 18); shown once the goal moment has played.
  const cupLabel = state.reached && state.cups >= 1 ? `Bonus cup ${state.cups + 1}` : '';
  return (
    <section aria-label="Water">
      {/* What a screen reader hears, and announced when the amount changes; the drawing below is decoration. */}
      <p className="sr-only" aria-live="polite">{`Water ${amount} ${of}.${state.reached ? ' Goal reached.' : ''}${cupLabel ? ` ${cupLabel}.` : ''}`}</p>
      <div className="flex items-center gap-2">
        <span aria-hidden>{pour ? <WaterGlass key={pour.n} from={pour.from} level={pour.level} play={pour.play} width={HOME_GLASS_W} ink onSettled={done} /> : <WaterGlass from={still} level={still} play="none" width={HOME_GLASS_W} ink />}</span>
        <div className="min-w-0">
          <p aria-hidden className="font-script text-[28px] leading-none font-bold whitespace-nowrap">{amount}<span className="text-lg font-medium"> / {of.replace(/^of /, '')}</span></p>
          <p aria-hidden className="font-script text-lg">water</p>
          {/* One kept line (workflow 31): "goal reached", with the Undo line written over it for 5 s after a tap. */}
          <div className="relative">
            <p aria-hidden className={`font-script text-lg whitespace-nowrap text-[#3b7a57] ${reachedShown ? '' : 'invisible'}`}>{cupLabel ? cupLabel.toLowerCase() : 'goal reached ✓'}</p>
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
