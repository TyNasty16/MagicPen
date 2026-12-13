import { afterEach, describe, expect, it, vi } from 'vitest';
import { BRAND_WAIT_MS, OFFLINE_WAIT_MS, brandWaitMs, brandWaitState, fromBranded, lookupBranded, loadPiece, normBarcode, pieceFiles, pieceKey, searchBranded, upcKey, type BrandedManifest, type BrandedRow } from './brandedFoods';

const row = (name: string, brand: string, upc = '1', serving = '1 cup (240 ml)', amt = 240, unit: 'g' | 'ml' = 'ml'): BrandedRow => [name, brand, 50, 5.4, 2.5, 1.9, 0, upc, serving, amt, unit];
const m: BrandedManifest = { release: '2026-10-29', count: 3, pieces: { cho: [2, 6000], gre: [1, 900], yog: [1, 3000] }, upc: ['228'] };

describe('pieceKey', () => {
  it('uses the smallest piece among typed words of 3+ letters', () => {
    expect(pieceKey(m, 'chobani greek')).toBe('gre');
    expect(pieceKey(m, 'chob')).toBe('cho');
  });
  it('waits for 3 letters and skips filler words', () => {
    expect(pieceKey(m, 'ch')).toBeUndefined();
    expect(pieceKey(m, 'the chob')).toBe('cho');
  });
  it('gives nothing when a typed word has no piece', () => {
    expect(pieceKey(m, 'chob zzz')).toBeUndefined();
  });
  it('names split pieces', () => {
    expect(pieceFiles(m, 'cho')).toEqual(['cho-1.json', 'cho-2.json']);
    expect(pieceFiles(m, 'gre')).toEqual(['gre.json']);
  });
});

describe('searchBranded', () => {
  const rows = [row('Vanilla greek yogurt', 'Chobani'), row('Greek yogurt, plain', 'Chobani'), row('Chocolate milk', 'Fairlife')];
  it('matches name and brand words, name start first', () => {
    expect(searchBranded(rows, 'greek chob').map((r) => r[0])).toEqual(['Greek yogurt, plain', 'Vanilla greek yogurt']);
  });
  it('ranks a brand match after a name match', () => {
    expect(searchBranded(rows, 'cho').map((r) => r[0])).toEqual(['Chocolate milk', 'Greek yogurt, plain', 'Vanilla greek yogurt']);
  });
});

describe('fromBranded', () => {
  it('uses ml for drinks and keeps the serving and 100 ml', () => {
    const p = fromBranded(row('2% milk', 'Fairlife'));
    expect(p).toMatchObject({ name: '2% milk (Fairlife)', unit: 'ml', portions: [['1 cup (240 ml)', 240], ['100 ml', 100]] });
  });
  it('falls back to 100 g with no serving', () => {
    expect(fromBranded(row('Bar', '', '1', '', 0, 'g')).portions).toEqual([['100 g', 100]]);
    expect(fromBranded(row('Soda', '', '1', '1 can (355ml)', 355)).unit).toBe('ml');
  });
});

describe('barcodes', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('keys like the build script', () => {
    expect(normBarcode('0818290012289')).toBe('818290012289');
    expect(upcKey('818290012289')).toBe('228');
  });
  it('finds a scanned barcode in the USDA piece, else gives nothing', async () => {
    const hit = row('Greek yogurt', 'Chobani', '818290012289');
    const fetch = vi.fn(async (url: string) => ({ ok: true, json: async () => (url.endsWith('manifest.json') ? m : [hit]) }));
    vi.stubGlobal('fetch', fetch);
    expect(await lookupBranded(['0818290012289'])).toEqual(hit);
    expect(fetch).toHaveBeenCalledWith('/data/branded/2026-10-29/upc/228.json', expect.anything());
    expect(await lookupBranded(['0818290099999'])).toBeUndefined(); // piece 999 is not in the list
  });
  it('gives nothing when offline, so Open Food Facts is tried', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await lookupBranded(['818290012289'])).toBeUndefined();
  });
});

describe('loadPiece', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('joins split parts', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, json: async () => (url.endsWith('manifest.json') ? m : url.endsWith('cho-1.json') ? [row('A', '')] : [row('B', '')]) })));
    expect((await loadPiece('cho')).map((r) => r[0])).toEqual(['A', 'B']);
  });
});

describe('brandedName', () => {
  it('adds the brand unless the name already has it', async () => {
    const { brandedName } = await import('./brandedFoods');
    expect(brandedName(row('Greek yogurt', 'Chobani'))).toBe('Greek yogurt (Chobani)');
    expect(brandedName(row('Fairlife Milk, Ultra-Filtered', 'fairlife'))).toBe('Fairlife Milk, Ultra-Filtered');
  });
});

describe('brand wait (workflow 61)', () => {
  const st = (o: Partial<Parameters<typeof brandWaitState>[0]>) => brandWaitState({ cached: false, error: false, online: true, timedOut: false, ...o });
  it('a saved part is ready at once, online or not', () => {
    expect(st({ cached: true })).toBe('ready');
    expect(st({ cached: true, online: false, timedOut: true })).toBe('ready');
  });
  it('waits, then gives up online after 4 s', () => {
    expect(st({})).toBe('waiting');
    expect(st({ timedOut: true })).toBe('gaveUp');
    expect(brandWaitMs(true)).toBe(BRAND_WAIT_MS);
  });
  it('offline gives up within a second', () => {
    expect(brandWaitMs(false)).toBe(OFFLINE_WAIT_MS);
    expect(st({ online: false })).toBe('waiting');
    expect(st({ online: false, timedOut: true })).toBe('offline');
  });
  it('a failed fetch is failed, not waiting', () => {
    expect(st({ error: true })).toBe('failed');
  });
});
