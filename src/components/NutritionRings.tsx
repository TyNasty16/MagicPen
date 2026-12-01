import ProteinShaker from './ProteinShaker';
import { loadShakerMemory, shakerState } from '../lib/shaker';
import type { Targets } from '../lib/targets';
import { whole, type Totals } from '../lib/nutrition';

/**
 * Home's compact nutrition (workflow 15, shaker from workflow 16): the protein goal as a shaker that fills,
 * in the journal look (workflow 27b). Calories are a line in Today's log; carbs and fat are on Food.
 */
export function CompactNutritionRings({ totals, targets, today }: { totals: Totals; targets: Targets; today: string }) {
  // Still: the fill pop-up does the moving (workflow 20). This only reads the remembered state; it never writes it.
  const shaker = shakerState(today, Math.round(totals.proteinG), targets.proteinG, loadShakerMemory());
  const reachedShown = shaker.reached;
  const summary = `Protein ${whole(totals.proteinG)} of ${targets.proteinG} g.${shaker.reached ? ' Goal reached.' : ''} Calories ${whole(totals.kcal)} of ${targets.calories.toLocaleString()} kcal.`;
  return (
    <div className="flex items-end gap-2">
      <span className="sr-only">{summary} Open Food.</span>
      <ProteinShaker from={shaker.level} level={shaker.level} play="none" goal={targets.proteinG} width={58} ink />
      <div aria-hidden className="min-w-0 pb-1">
        <p className="font-script text-[28px] leading-none font-bold whitespace-nowrap">{whole(totals.proteinG)}<span className="text-lg font-medium"> / {targets.proteinG} g</span></p>
        <p className="font-script text-lg">protein</p>
        <p className={`font-script text-lg text-[#3b7a57] ${reachedShown ? '' : 'invisible'}`}>goal reached ✓</p>
      </div>
    </div>
  );
}
