import ProteinShaker from './ProteinShaker';
import { useState } from 'react';
import UndoChip from './UndoChip';
import { deleteFoodLog, saveFoodLog } from '../db/db';
import { announceFill, undoFill } from '../lib/fillEvents';
import { proteinQuickEntry } from '../lib/proteinQuick';
import { HOME_SHAKER_W } from '../lib/homeTiles';
import { loadShakerMemory, shakerState } from '../lib/shaker';
import type { Targets } from '../lib/targets';
import { whole, type Totals } from '../lib/nutrition';

/**
 * Home's compact nutrition (workflow 15, shaker from workflow 16): the protein goal as a shaker that fills,
 * in the journal look (workflow 27b). Calories are a line in Today's log; carbs and fat are on Food.
 */
export function CompactNutritionRings({ totals, targets, today, quickG }: { totals: Totals; targets: Targets; today: string; quickG: number }) {
  // Still: the fill pop-up does the moving (workflow 20). This only reads the remembered state; it never writes it.
  const shaker = shakerState(today, Math.round(totals.proteinG), targets.proteinG, loadShakerMemory());
  const reachedShown = shaker.reached;
  const summary = `Protein ${whole(totals.proteinG)} of ${targets.proteinG} g.${shaker.reached ? ' Goal reached.' : ''} Calories ${whole(totals.kcal)} of ${targets.calories.toLocaleString()} kcal.`;
  // Protein quick add (workflow 43): the owner's own amount, with a short Undo like water's.
  const [last, setLast] = useState<{ tap: number; id?: number }>({ tap: 0 });
  const add = () => {
    announceFill('protein');
    const tap = Date.now();
    setLast({ tap });
    void saveFoodLog(proteinQuickEntry(quickG, today)).then((id) => setLast((l) => (l.tap === tap ? { tap, id } : l)));
  };
  return (
    <section aria-label="Protein">
      <div className="flex items-center gap-2">
        {/* Drawn as tall as the water glass beside it (workflow 43). */}
        <a href="#/food?from=home" className="shrink-0 text-pen no-underline">
          <span className="sr-only">{summary} Open Food.</span>
          <ProteinShaker from={shaker.level} level={shaker.level} play="none" goal={targets.proteinG} width={HOME_SHAKER_W} ink />
        </a>
        <div className="min-w-0">
          {/* A second, hidden link so the numbers open Food too; one link round both would put the Undo inside it. */}
          <a href="#/food?from=home" aria-hidden tabIndex={-1} className="block text-pen no-underline">
            <p className="font-script text-[28px] leading-none font-bold whitespace-nowrap">{whole(totals.proteinG)}<span className="text-lg font-medium"> / {targets.proteinG} g</span></p>
            <p className="font-script text-lg">protein</p>
          </a>
          {/* One kept line, as on the water tile: "goal reached", with the Undo written over it for 5 s after a tap. */}
          <div className="relative">
            <p aria-hidden className={`font-script text-lg whitespace-nowrap text-[#3b7a57] ${reachedShown ? '' : 'invisible'}`}>goal reached ✓</p>
            <div className="absolute inset-0 flex items-center">
              <UndoChip inline tap={last.tap} text={`Added ${quickG} g protein`} onUndo={() => { if (last.id === undefined) return false; undoFill('protein'); void deleteFoodLog(last.id); return true; }} />
            </div>
          </div>
        </div>
      </div>
      <button type="button" aria-label={`Add ${quickG} grams protein`} onClick={add} className="mt-2 min-h-11 w-full border-[1.5px] border-dashed border-pen text-lg">
        + {quickG} g
      </button>
    </section>
  );
}
