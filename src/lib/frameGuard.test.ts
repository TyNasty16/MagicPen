import { describe, expect, it } from 'vitest';
import { isFramed } from './frameGuard';

// Workflow 51: Steady refuses to show inside another site's page.
describe('frame guard', () => {
  it('a normal tab is not framed', () => {
    const w = {} as Window;
    expect(isFramed({ top: w, self: w })).toBe(false);
  });
  it('inside another page is framed', () => {
    expect(isFramed({ top: {}, self: {} })).toBe(true);
  });
  it('a browser that blocks reading top counts as framed', () => {
    const w = { self: {} } as { top: unknown; self: unknown };
    Object.defineProperty(w, 'top', { get: () => { throw new Error('blocked'); } });
    expect(isFramed(w)).toBe(true);
  });
});
