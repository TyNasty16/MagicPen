import { describe, expect, it } from 'vitest';
import { fillState } from './shaker';
import { bonusCupMl, removeFromLast, waterStep } from './water';

// Workflow 18: bonus cups past the water goal, and the Food screen's "−" step.
const D = '2026-11-28', T = 2662, C = 946;
const mem = (lastTotal: number, goalShown = true) => ({ date: D, lastTotal, goalShown });

describe('bonus cups past the water goal', () => {
  it.each([
    ['first look past the goal: quiet, at the bonus level', null, T + 473, 'none', 0.5, 0],
    ['add within a cup: pour', mem(T), T + 237, 'shake', 237 / C, 0],
    ['cup completes: short drink, then the next cup', mem(T + 900), T + C + 100, 'cup', 100 / C, 1],
    ['goal-crossing add that also fills a cup: goal only', mem(T - 100, false), T + C + 50, 'goal', 50 / C, 1],
    ['"−" back across a cup edge: quiet, count falls', mem(T + C + 50), T + C - 186, 'none', (C - 186) / C, 0],
    ['"−" below the goal: still reached, glass empty', mem(T + 100), T - 136, 'none', 0, 0],
    ['edge: 945 over is still cup 1', mem(T + 900), T + 945, 'shake', 945 / C, 0],
    ['edge: 946 over finishes cup 1', mem(T + 945), T + 946, 'cup', 0, 1],
  ] as const)('%s', (_, memory, total, play, level, cups) => {
    const s = fillState(D, total, T, memory, C);
    expect(s.play).toBe(play);
    expect(s.level).toBeCloseTo(level, 6);
    expect(s.cups).toBe(cups);
    expect(s.reached).toBe(true);
  });

  it('the shaker (no cup) is unchanged: empty after the goal', () => {
    expect(fillState(D, 140, 100, mem(110)).level).toBe(0);
    expect(fillState(D, 140, 100, mem(90, false))).toMatchObject({ play: 'goal', level: 0, cups: 0 });
  });

  it('cup sizes and the one step size', () => {
    expect([bonusCupMl('imperial'), bonusCupMl('metric')]).toEqual([946, 1000]);
    expect(waterStep('metric')).toEqual({ ml: 250, amount: '250 ml' });
    expect(waterStep('imperial').amount).toBe('8 fl oz');
  });
});

describe('"−" takes the step off the most recent entry', () => {
  const oz8 = waterStep('imperial').ml;
  it.each([
    ['two 8s: the latest goes', [{ id: 1, ml: oz8 }, { id: 2, ml: oz8 }], { delete: 2 }],
    ['a smaller entry is deleted (never spills over)', [{ id: 1, ml: oz8 }, { id: 2, ml: 148 }], { delete: 2 }],
    ['a bigger entry is reduced', [{ id: 1, ml: 591 }], { update: 1, ml: 591 - oz8 }],
    ['ids out of order: highest id is the latest', [{ id: 5, ml: 500 }, { id: 3, ml: oz8 }], { update: 5, ml: 500 - oz8 }],
    ['no entries: nothing', [], null],
  ] as const)('%s', (_, entries, out) => {
    const r = removeFromLast([...entries], oz8);
    if (out && 'update' in out) expect(r).toEqual({ update: out.update, ml: expect.closeTo(out.ml, 6) });
    else expect(r).toEqual(out);
  });
});
