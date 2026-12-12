// Mini weight goals (workflow 56): fixed checkpoints between the start weight and the goal, every 5% of the start
// weight, rounded to whole units (owner). The goal itself is the last item. Facts and maths only: a ~date is a guess
// if the current pace continued, and it never says anything about doses.

const DAY = 864e5;
export const MINI_STEP = 0.05;

export type MiniState = 'reached' | 'next' | 'upcoming';
export interface MiniGoal { value: number; goal: boolean; state: MiniState; dateText: string }

/**
 * The checkpoints in display units (lb or kg). `current` is the weight Home shows; `perDay` is the trend's pace per
 * day (the same straight fit as Body's goal date), or null when there is none. A checkpoint is reached while the current
 * weight is at or below it, so a gain un-ticks it (owner, 2026-12-12). Empty unless the goal is below the start.
 */
export function miniGoals({ start, goal, current, perDay, noDates, today }: { start: number; goal: number; current: number; perDay: number | null; noDates?: boolean; today: Date }): MiniGoal[] {
  if (!(goal < start)) return [];
  const values: number[] = [];
  for (let k = 1; ; k++) {
    const v = Math.round((start * (100 - 100 * MINI_STEP * k)) / 100); // whole percents, so 190 → 180.5 rounds the same every time
    if (v <= goal) break;
    values.push(v);
  }
  values.push(goal);
  let nextFound = false;
  return values.map((value, i) => {
    const isGoal = i === values.length - 1;
    if (current <= value) return { value, goal: isGoal, state: 'reached', dateText: 'reached' };
    const state: MiniState = nextFound ? 'upcoming' : 'next';
    nextFound = true;
    return { value, goal: isGoal, state, dateText: guessDate(current - value, perDay, noDates, today) };
  });
}

/** "~Jan 9" if the pace continued; "no estimate yet" when the trend is flat, rising, too steep to trust, or over 3 years. */
function guessDate(toGo: number, perDay: number | null, noDates: boolean | undefined, today: Date): string {
  if (noDates || perDay === null || perDay * 7 > -0.1) return 'no estimate yet';
  const days = toGo / -perDay;
  if (days > 3 * 365) return 'no estimate yet';
  const d = new Date(today.getTime() + days * DAY);
  const sameYear = d.getFullYear() === today.getFullYear() || days < 300;
  return `~${d.toLocaleDateString('en-US', sameYear ? { month: 'short', day: 'numeric' } : { month: 'short', year: 'numeric' })}`;
}

/** Home's one line (workflow 57): the next checkpoint (none once the goal is reached) and how many are reached. */
export function nextMini(items: MiniGoal[]): { next?: MiniGoal; reached: number; total: number } {
  return { next: items.find((g) => g.state === 'next'), reached: items.filter((g) => g.state === 'reached').length, total: items.length };
}

/** Where each checkpoint sits on Body's tape, from the start (0) to the goal (1), in the same display units. */
export function tapeMarks(items: MiniGoal[], start: number, goal: number): (MiniGoal & { share: number })[] {
  return items.map((g) => ({ ...g, share: Math.min(1, Math.max(0, (start - g.value) / (start - goal))) }));
}

/**
 * Which tape marks get words (workflow 57): each kept mark is at least `gap` (in tape units, 310 wide) from the last
 * one kept and inside `[from, to]` (as shares), so close marks never print words over each other or over the start and
 * goal labels. A mark in the `prefer` state wins a clash. The circles all stay; the screen-reader label names every mark.
 */
export function wordsThatFit<T extends { share: number; state: MiniState }>(list: T[], gap: number, [from, to]: [number, number], prefer?: MiniState): Set<T> {
  const kept: T[] = [];
  for (const m of list) {
    if (m.share < from || m.share > to) continue;
    const last = kept.at(-1);
    if (last && (m.share - last.share) * 310 < gap) {
      if (m.state === prefer) kept[kept.length - 1] = m;
      continue;
    }
    kept.push(m);
  }
  return new Set(kept);
}
