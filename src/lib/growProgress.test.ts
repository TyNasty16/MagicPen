import { describe, expect, it } from 'vitest';
import { CHART_BASE, GROW_STEP, growCap, grownHeight, trackHeight } from './growProgress';

describe('growing chart', () => {
  const base = CHART_BASE, max = 2 * CHART_BASE, grow = 224;

  it('stays normal before the pin and on rubber-band scroll', () => {
    expect(grownHeight(0, base, max, grow)).toBe(224);
    expect(grownHeight(-40, base, max, grow)).toBe(224);
  });

  it('grows with scroll and holds at double past the end', () => {
    expect(grownHeight(112, base, max, grow)).toBe(336);
    expect(grownHeight(224, base, max, grow)).toBe(448);
    expect(grownHeight(900, base, max, grow)).toBe(448);
  });

  it('moves in 8 px steps', () => {
    for (const s of [3, 17, 50, 133, 201]) expect((grownHeight(s, base, max, grow) - base) % GROW_STEP).toBe(0);
  });

  it('caps on a short phone, never below normal or above double', () => {
    expect(growCap(base, 330.6)).toBe(330);
    expect(growCap(base, 1000)).toBe(448);
    expect(growCap(base, 100)).toBe(224);
    expect(grownHeight(500, base, growCap(base, 330), grow)).toBe(330);
    expect(grownHeight(500, base, base, grow)).toBe(224);
  });

  it('track = block at full size + grow + hold; none when it cannot grow', () => {
    expect(trackHeight(473, 224, 448, 224, 422)).toBe(473 + 224 + 224 + 422);
    expect(trackHeight(473, 224, 224, 224, 422)).toBeUndefined();
  });
});
