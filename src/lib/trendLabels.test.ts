import { describe, expect, it } from 'vitest';
import { avgLabelIndex } from '../components/TrendChart';

describe('"avg" label placement (workflow 31)', () => {
  it('stays at the end when the two line ends are far apart', () => {
    expect(avgLabelIndex(30, 2, 10)).toBe(29); // 2/10 of 160px = 32px
  });
  it('moves about a fifth back when the ends would touch', () => {
    expect(avgLabelIndex(30, 0.5, 10)).toBe(23); // 8px apart
  });
  it('keeps the end on very short lines', () => {
    expect(avgLabelIndex(2, 0, 10)).toBe(1);
  });
});
