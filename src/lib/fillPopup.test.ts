import { describe, expect, it } from 'vitest';
import { announceFill, holdFill, onFill, type FillNote } from './fillEvents';
import { closeAfterMs, planFill, WATER_WAIT_MS } from './fillPopup';

// Workflow 20: the fill pop-up's plan follows the same rules as the tiles had.
const D = '2026-11-29';
const mem = (lastTotal: number, goalShown = false) => ({ date: D, lastTotal, goalShown });

describe('planFill', () => {
  it.each([
    ['first look of the day: quiet', null, 1200, 2662, 0, null],
    ['water added: pour', mem(1000), 1500, 2662, 946, 'shake'],
    ['goal crossed: the goal moment', mem(2500), 2700, 2662, 946, 'goal'],
    ['bonus cup filled: the short drink', mem(2662 + 900, true), 2662 + 950, 2662, 946, 'cup'],
    ['protein down (a delete or edit): quiet', mem(80), 60, 140, 0, null],
  ] as const)('%s', (_, memory, total, target, cup, play) => {
    const r = planFill(D, total, target, cup, memory, true);
    expect(r.popup?.play ?? null).toBe(play);
    expect(r.next.lastTotal).toBe(total);
  });

  it('switch off: no pop-up, but the memory still moves on (turning it on later replays nothing)', () => {
    const off = planFill(D, 2700, 2662, 946, mem(2500), false);
    expect(off.popup).toBeNull();
    expect(off.next).toEqual({ date: D, lastTotal: 2700, goalShown: true });
    expect(planFill(D, 2700, 2662, 946, off.next, true).popup).toBeNull();
  });

  it('timings: water pours almost at once (workflow 34); the protein pop-up closes 3 s after a pour, 1.5 s after a drink', () => {
    expect(WATER_WAIT_MS).toBeLessThanOrEqual(200);
    expect([closeAfterMs('shake'), closeAfterMs('goal'), closeAfterMs('cup')]).toEqual([3000, 1500, 1500]);
  });
});

describe('fill notes', () => {
  it('reach every listener until it stops listening', () => {
    const got: FillNote[] = [];
    const stop = onFill((n) => got.push(n));
    holdFill('protein');
    announceFill('water');
    stop();
    announceFill('protein');
    expect(got).toEqual([{ type: 'hold', kind: 'protein' }, { type: 'go', kind: 'water' }]);
  });
});
