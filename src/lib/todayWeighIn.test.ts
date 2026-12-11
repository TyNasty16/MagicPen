import { describe, expect, it } from 'vitest';
import { todayWeighIn } from './todayWeighIn';

describe('todayWeighIn', () => {
  it('is undefined when nothing is logged today', () => {
    expect(todayWeighIn([{ id: 1, date: '2026-12-10' }], '2026-12-11')).toBeUndefined();
    expect(todayWeighIn([], '2026-12-11')).toBeUndefined();
  });

  it('returns the latest of two weigh-ins today (highest id), whatever the order', () => {
    const entries = [{ id: 7, date: '2026-12-11' }, { id: 3, date: '2026-12-10' }, { id: 5, date: '2026-12-11' }];
    expect(todayWeighIn(entries, '2026-12-11')?.id).toBe(7);
  });
});
