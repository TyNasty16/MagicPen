import { describe, expect, it } from 'vitest';
import { KEYS } from './keys';

describe('screen keys (workflow 30)', () => {
  it('has a short key for each of the six screens', () => {
    for (const screen of ['home', 'doses', 'body', 'symptoms', 'detail', 'food'] as const) {
      expect(KEYS[screen].length).toBeGreaterThan(0);
      for (const line of KEYS[screen]) expect(line.trim().length).toBeGreaterThan(5);
    }
  });
  it('gives no dose advice', () => {
    expect(Object.values(KEYS).flat().join(' ')).not.toMatch(/increase|should take|recommend/i);
  });
});
