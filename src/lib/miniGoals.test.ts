import { describe, expect, it } from 'vitest';
import { miniGoals, nextMini, tapeMarks, wordsThatFit } from './miniGoals';

const today = new Date(2026, 11, 12, 12);
const perDay = -1.9 / 7;

describe('miniGoals', () => {
  it('every 5% of the start, whole pounds, then the goal as entered (owner example)', () => {
    const g = miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay, today });
    expect(g.map((x) => x.value)).toEqual([205, 194, 184, 176.4]);
    expect(g.map((x) => x.goal)).toEqual([false, false, false, true]);
  });

  it('whole kilograms for kg users; steps at or below the goal are dropped', () => {
    expect(miniGoals({ start: 98, goal: 80, current: 97, perDay: null, today }).map((x) => x.value)).toEqual([93, 88, 83, 80]);
    // 200 → 190, 180 (= goal, dropped), goal 180
    expect(miniGoals({ start: 200, goal: 180, current: 199, perDay: null, today }).map((x) => x.value)).toEqual([190, 180]);
  });

  it('reached while the current weight is at or below; a gain un-ticks; next is the first not reached', () => {
    const g = miniGoals({ start: 216, goal: 176.4, current: 194, perDay, today });
    expect(g.map((x) => x.state)).toEqual(['reached', 'reached', 'next', 'upcoming']);
    expect(g[0].dateText).toBe('reached');
    const after = miniGoals({ start: 216, goal: 176.4, current: 195, perDay, today });
    expect(after.map((x) => x.state)).toEqual(['reached', 'next', 'upcoming', 'upcoming']);
  });

  it('dates are a guess at the current pace', () => {
    const g = miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay, today });
    // 7.5 lb at 1.9 lb a week ≈ 27.6 days → Jan 9
    expect(g[2].dateText).toBe('~Jan 9');
  });

  it('flat, rising or untrusted pace says "no estimate yet"', () => {
    for (const p of [null, 0, 0.1, -0.01]) {
      expect(miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay: p, today })[2].dateText).toBe('no estimate yet');
    }
    expect(miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay, noDates: true, today })[2].dateText).toBe('no estimate yet');
  });

  it('nothing when the goal is not below the start', () => {
    expect(miniGoals({ start: 180, goal: 180, current: 180, perDay, today })).toEqual([]);
    expect(miniGoals({ start: 170, goal: 180, current: 175, perDay, today })).toEqual([]);
  });

  it('rounds whole percents the same every time, and gives a year for a far date in another year', () => {
    expect(miniGoals({ start: 190, goal: 150, current: 189, perDay: null, today }).map((x) => x.value)).toEqual([181, 171, 162, 152, 150]);
    const lateDec = new Date(2026, 11, 28, 12);
    // 2 lb at 1 lb a week → 14 days → Jan 11 (next year, but under 300 days: no year)
    expect(miniGoals({ start: 216, goal: 176.4, current: 207, perDay: -1 / 7, today: lateDec })[0].dateText).toBe('~Jan 11');
    // 30.6 lb at 0.5 lb a week ≈ 428 days → Feb 29 2028, so a year is shown
    expect(miniGoals({ start: 216, goal: 176.4, current: 207, perDay: -0.5 / 7, today: lateDec }).at(-1)?.dateText).toBe('~Feb 2028');
  });

  it('Home line: the next checkpoint and the count reached; nothing next once the goal is reached', () => {
    const n = nextMini(miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay, today }));
    expect([n.next?.value, n.reached, n.total]).toEqual([184, 2, 4]);
    const done = nextMini(miniGoals({ start: 216, goal: 176.4, current: 176, perDay, today }));
    expect([done.next, done.reached, done.total]).toEqual([undefined, 4, 4]);
  });

  it('tape marks sit between start (0) and goal (1)', () => {
    const m = tapeMarks(miniGoals({ start: 216, goal: 176.4, current: 191.5, perDay, today }), 216, 176.4);
    expect(m.map((x) => +x.share.toFixed(3))).toEqual([0.278, 0.556, 0.808, 1]);
  });

  it('tape marks clamp to the tape; a goal-only list has the goal next', () => {
    const items = miniGoals({ start: 200, goal: 195, current: 199, perDay: null, today });
    expect(items.map((x) => x.value)).toEqual([195]);
    expect(nextMini(items).next?.goal).toBe(true);
    expect(tapeMarks([{ value: 210, goal: false, state: 'reached', dateText: '' }, { value: 190, goal: true, state: 'next', dateText: '' }], 200, 195).map((x) => x.share)).toEqual([0, 1]);
  });

  it('words fit: close marks drop words, the next mark wins a clash, ends are kept clear', () => {
    const m = (share: number, state: 'reached' | 'next' | 'upcoming' = 'reached') => ({ share, state });
    const a = m(0.3), b = m(0.35, 'next'), c = m(0.6, 'upcoming'), edge = m(0.1), end = m(0.9, 'upcoming');
    expect([...wordsThatFit([edge, a, b, c, end], 30, [0.175, 0.82], 'next')]).toEqual([b, c]);
    expect([...wordsThatFit([a, b], 30, [0.175, 0.82])]).toEqual([a]);
    expect(wordsThatFit([], 30, [0.175, 0.82]).size).toBe(0);
  });
});
