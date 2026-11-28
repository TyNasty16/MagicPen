// Fill trackers for Home's protein shaker (workflow 16) and water glass (workflow 17). Pure: what each shows today
// and whether to play an animation. The phone remembers, per day, the last total Home showed and whether the goal
// moment has played. This memory stays on the phone: it is not backed up (a restore at worst changes a level quietly).

export const SHAKER_KEY = 'steady.shaker';
export const WATER_GLASS_KEY = 'steady.waterGlass';

export interface ShakerMemory { date: string; lastTotal: number; goalShown: boolean }
/** 'cup': a bonus cup past the water goal filled (workflow 18): a short drink, no goal queue. */
export type ShakerPlay = 'none' | 'shake' | 'goal' | 'cup';

export interface ShakerState {
  /** Fill before any animation (0..1): where the bottle was last time Home showed it. */
  from: number;
  /** Fill when settled (0..1). Empty once the goal is reached: the shake has been drunk. */
  level: number;
  play: ShakerPlay;
  /** Goal reached today (stays for the day, even if food is deleted later or the target changes). */
  reached: boolean;
  /** Bonus cups finished past the goal today (water only; 0 for the shaker). */
  cups: number;
  next: ShakerMemory;
}

const fill = (total: number, target: number) => (target > 0 ? Math.min(1, Math.max(0, total / target)) : 0);

/**
 * `cup` (water only, workflow 18): once the goal is reached, water past it fills bonus cups of this many ml.
 * With `cup = 0` (the shaker) the glass stays empty after the goal, as before.
 */
export function fillState(today: string, total: number, target: number, memory: ShakerMemory | null, cup = 0): ShakerState {
  const atGoal = target > 0 && total >= target;
  // Past the goal: how far into the current bonus cup, and how many cups are finished (whole ml, never floats).
  const bonus = (t: number) => {
    const over = cup > 0 && target > 0 ? Math.max(0, Math.round(t) - target) : 0;
    return { level: cup > 0 ? (over % cup) / cup : 0, cups: cup > 0 ? Math.floor(over / cup) : 0 };
  };
  const now = bonus(total);
  // First look of the day (or ever): the level is set quietly, no animation. If the goal was already reached, it shows as reached.
  if (!memory || memory.date !== today) {
    const lvl = atGoal ? now.level : fill(total, target);
    return { from: lvl, level: lvl, play: 'none', reached: atGoal, cups: atGoal ? now.cups : 0, next: { date: today, lastTotal: total, goalShown: atGoal } };
  }
  const m = memory;
  const added = total > m.lastTotal;
  if (m.goalShown) {
    const before = bonus(m.lastTotal);
    const play: ShakerPlay = added && now.cups > before.cups ? 'cup' : added && now.level > before.level ? 'shake' : 'none';
    return { from: before.level, level: now.level, play, reached: true, cups: now.cups, next: { ...m, lastTotal: total } };
  }
  const from = fill(m.lastTotal, target);
  // The goal moment plays only when added protein reaches the goal (a lowered target just marks it reached).
  // Past the goal it ends at the bonus-cup level (water); one add that also fills a cup plays the goal moment only.
  if (atGoal) return { from, level: now.level, play: added ? 'goal' : 'none', reached: true, cups: now.cups, next: { date: today, lastTotal: total, goalShown: true } };
  return { from, level: fill(total, target), play: added ? 'shake' : 'none', reached: false, cups: 0, next: { date: today, lastTotal: total, goalShown: false } };
}

export function loadShakerMemory(key = SHAKER_KEY): ShakerMemory | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null') as ShakerMemory | null;
    return v && typeof v.date === 'string' && typeof v.lastTotal === 'number' && typeof v.goalShown === 'boolean' ? v : null;
  } catch {
    return null;
  }
}
export function saveShakerMemory(m: ShakerMemory, key = SHAKER_KEY): void {
  try { localStorage.setItem(key, JSON.stringify(m)); } catch { /* storage blocked: it may shake again next time */ }
}

/** The protein shaker's name for the shared tracker (kept for its tests and callers). */
export const shakerState = fillState;
