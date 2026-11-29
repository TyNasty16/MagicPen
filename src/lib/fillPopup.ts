// What the fill pop-up shows (workflow 20). Pure: the same rules as the tiles had (shaker.ts), so the first look of
// the day is quiet, the goal moment plays once a day and bonus cups follow workflow 18.
import { fillState, type ShakerMemory, type ShakerPlay } from './shaker';

export interface FillPlan { from: number; level: number; play: ShakerPlay; reached: boolean; cups: number }

/** The memory to keep, and the pop-up to show (null when nothing was added, or the switch is off). */
export function planFill(today: string, total: number, target: number, cup: number, memory: ShakerMemory | null, enabled: boolean): { next: ShakerMemory; popup: FillPlan | null } {
  const s = fillState(today, total, target, memory, cup);
  const popup = enabled && s.play !== 'none' ? { from: s.from, level: s.level, play: s.play, reached: s.reached, cups: s.cups } : null;
  return { next: s.next, popup };
}

/** How long the pop-up stays once its animation has finished: longer after a plain pour, shorter after a drink. */
export const closeAfterMs = (play: ShakerPlay) => (play === 'goal' || play === 'cup' ? 1500 : 3000);

/** Water taps are gathered: the pop-up waits this long after the last tap (owner, 2026-11-29). */
export const WATER_WAIT_MS = 2000;
/** Protein: a short wait after the food sheet closes, so the saved food has reached today's total. */
export const PROTEIN_WAIT_MS = 600;
