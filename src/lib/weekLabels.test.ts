import { describe, expect, it } from 'vitest';
import { endIndexes, placeLabels, sampleLine, type Pt, type Rect } from './weekLabels';

// Workflow 48: first and last numbers on the 7-day graph, each in the emptiest nearby spot.
const DAY = 864e5;
const plot: Rect = { left: 40, top: 30, right: 360, bottom: 220 };
const line = (ys: number[]): Pt[] => ys.map((y, i) => ({ x: 40 + i * 30, y }));
const place = (pts: Pt[], extra: Pt[] = []) => {
  const ends = [pts[0], pts[pts.length - 1]].map((p) => ({ ...p, text: '186.4' }));
  return placeLabels(ends, [...sampleLine(pts), ...extra], plot);
};

describe('which weigh-ins get a number', () => {
  it('first and last; one weigh-in gets one; two within 3 days keep only the last', () => {
    expect(endIndexes([0, DAY, 2 * DAY, 6 * DAY])).toEqual([0, 3]);
    expect(endIndexes([5 * DAY])).toEqual([0]);
    expect(endIndexes([0, 2 * DAY])).toEqual([1]);
    expect(endIndexes([])).toEqual([]);
  });
});

describe('placing the numbers', () => {
  it('a falling week: the first number goes above-right, clear of the line dropping below it', () => {
    const [first] = place(line([60, 90, 120, 150, 170, 185, 200]));
    expect(first.anchor).toBe('start');
    expect(first.box.bottom).toBeLessThan(60);
  });

  it('a rising week: the first number moves below the line, not into it', () => {
    const [first] = place(line([160, 140, 120, 100, 80, 60, 50]));
    expect(first.box.top).toBeGreaterThan(160);
  });

  it('the last number stays inside the plot and off the dotted guess running on to the right', () => {
    const pts = line([120, 121, 119, 120, 122, 121, 120]);
    const guess = sampleLine([pts[6], { x: 350, y: 120 }]);
    const [, last] = place(pts, guess);
    expect(last.box.right).toBeLessThanOrEqual(plot.right);
    for (const g of guess.filter((p) => p.x > pts[6].x + 8)) expect(g.x < last.box.left || g.x > last.box.right || g.y < last.box.top || g.y > last.box.bottom).toBe(true);
  });

  it('a first dot at the top edge puts its number below; the two numbers never overlap', () => {
    const [first, last] = place(line([31, 60, 90, 120, 150, 180, 120]));
    expect(first.box.top).toBeGreaterThan(31);
    const apart = first.box.right < last.box.left || last.box.right < first.box.left || first.box.bottom < last.box.top || last.box.bottom < first.box.top;
    expect(apart).toBe(true);
  });
});
