// USDA Branded Foods (workflow 44): packaged US products, fetched from Steady's own site in small pieces as you search.
// Built by scripts/build-usda-branded.py at deploy time. A piece holds every food with a word starting with three letters;
// the service worker keeps each fetched piece, so a search done once works offline.
import { matches, words, type Pickable } from './foodSearch';

/** [name, brand, kcal, protein g, carbs g, fat g, fiber g, barcode, serving label, serving amount, unit] — per 100 g, or 100 ml for drinks. */
/** The 12th item, on rows with no barcode only, is the USDA FDC number (format s1, workflow 63). */
export type BrandedRow = [string, string, number, number, number, number, number, string, string, number, 'g' | 'ml', number?];
/** Steady ID of a brand food (workflow 63): "u" + barcode, or "b" + FDC number when there is no barcode. */
export const brandedId = (r: BrandedRow): string | undefined => (r[7] ? `u${r[7]}` : r[11] ? `b${r[11]}` : undefined);
export interface BrandedManifest { release: string; format?: string; count: number; pieces: Record<string, [number, number]>; upc: string[] }

export const BRANDED_NOTE = 'USDA Branded — labels change, check the pack';
export const BRANDED_MAX = 20;
/** Plain privacy line (owner decision, workflow 44): what reaches our own site when brand foods are searched. */
export const BRANDED_PRIVACY = 'Brand foods come from Steady’s own site (hosted by GitHub) in small parts: it sees the first three letters of a word you type, or part of a scanned barcode, the first time. Nothing else is sent.';
/** Full text in Settings, "Food data" (workflow 46; moved from the Log food sheet). */
export const FOOD_DATA_NOTE = [
  'Food data: USDA FoodData Central (public domain; generic foods from the 2024 survey list, restaurant items from 2018, brand foods from labels).',
  BRANDED_PRIVACY,
  'Search online, and barcodes not in the USDA list, use Open Food Facts (ODbL), only when you tap or scan; it sees the words or barcode sent.',
];
/** The one line on the Log food sheet (workflow 46); the full text is in Settings, under "Food data". */
export const BRANDED_PRIVACY_SHORT = 'Brand foods load from Steady’s own site, which sees the first three letters of a word you search, the first time.';
// Must match SKIP_WORDS in the build script: these words get no piece of their own.
const SKIP = new Set(['with', 'and', 'the', 'of', 'in', 'for', 'or', 'to', 'a', 'an', 'on', 'oz', 'lb', 'ct', 'pk', 'g', 'ml']);

const base = () => `${import.meta.env.BASE_URL}data/branded/`;

/** GET from our own site; the service worker answers from its cache when it has the file. Throws on failure. */
async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { credentials: 'omit' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json() as Promise<T>;
}

let manifest: Promise<BrandedManifest> | undefined;
export function loadManifest(): Promise<BrandedManifest> {
  manifest ??= getJson<BrandedManifest>(`${base()}manifest.json`).catch((e) => { manifest = undefined; throw e; });
  return manifest;
}

/** Letters in a piece key (must match KEY_LEN in the build script). */
export const KEY_LEN = 3;

/**
 * The piece to fetch for a search: of the typed words with 3+ letters, the one whose piece is smallest
 * ("chobani greek" → "gre" if that piece is smaller than "cho"). Every result must match every typed word, so any one piece is enough.
 */
export function pieceKey(m: BrandedManifest, query: string): string | undefined {
  let best: string | undefined;
  for (const w of words(query)) {
    if (w.length < KEY_LEN || SKIP.has(w)) continue;
    const k = w.slice(0, KEY_LEN);
    if (!m.pieces[k]) return undefined; // no food has a word starting with these letters
    if (!best || m.pieces[k][1] < m.pieces[best][1]) best = k;
  }
  return best;
}

/** True when the words typed could have a brand piece (a word of 3+ letters that is not a skipped word). */
export const hasPieceWord = (query: string) => words(query).some((w) => w.length >= KEY_LEN && !SKIP.has(w));

/** File names of a piece (split into -1, -2… when large). */
export function pieceFiles(m: BrandedManifest, key: string): string[] {
  const p = m.pieces[key];
  if (!p) return [];
  return p[0] === 1 ? [`${key}.json`] : Array.from({ length: p[0] }, (_, i) => `${key}-${i + 1}.json`);
}

const pieces = new Map<string, Promise<BrandedRow[]>>();
/** All rows under a piece key; [] when the list has no such piece. Retries after a failure. */
export function loadPiece(key: string): Promise<BrandedRow[]> {
  let p = pieces.get(key);
  if (!p) {
    p = loadManifest()
      .then((m) => Promise.all(pieceFiles(m, key).map((f) => getJson<BrandedRow[]>(`${base()}${m.release}/${f}`))))
      .then((parts) => parts.flat());
    p.catch(() => pieces.delete(key));
    pieces.set(key, p);
  }
  return p;
}

/** Rows whose name or brand has a word starting with each typed word. Name starting with the first word first, then shorter names, A–Z. */
export function searchBranded(rows: BrandedRow[], query: string, max = BRANDED_MAX): BrandedRow[] {
  const q = words(query);
  if (q.length === 0) return [];
  const hits: { r: BrandedRow; rank: number }[] = [];
  for (const r of rows) {
    const w = [...words(r[0]), ...words(r[1])];
    if (q.every((x) => w.some((y) => matches(y, x)))) {
      const n = words(r[0]), b = words(r[1]);
      hits.push({ r, rank: n[0] && matches(n[0], q[0]) ? 0 : b[0] && matches(b[0], q[0]) ? 1 : 2 });
    }
  }
  hits.sort((a, b) => a.rank - b.rank || a.r[0].length - b.r[0].length || a.r[0].localeCompare(b.r[0]) || a.r[1].localeCompare(b.r[1]));
  return hits.slice(0, max).map((h) => h.r);
}

/** "ml" for drinks (values are then per 100 ml). */
export const brandedUnit = (r: BrandedRow): 'g' | 'ml' => (r[10] === 'ml' ? 'ml' : 'g');

/** Name as saved: "Greek yogurt, vanilla (Chobani)", like an Open Food Facts pick; the brand is not repeated when the name has it. */
export const brandedName = (r: BrandedRow) => (r[1] && !r[0].toLowerCase().includes(r[1].toLowerCase()) ? `${r[0]} (${r[1]})` : r[0]);

export function fromBranded(r: BrandedRow): Pickable {
  const unit = brandedUnit(r);
  const id = brandedId(r);
  return {
    name: brandedName(r),
    unit,
    per100: { kcal: r[2], proteinG: r[3], carbsG: r[4], fatG: r[5], fiberG: r[6] },
    portions: [...(r[9] > 0 && r[8] ? [[r[8], r[9]] as [string, number]] : []), [`100 ${unit}`, 100]],
    note: BRANDED_NOTE,
    ...(id ? { steadyId: id } : {}),
  };
}

/** Barcode digits without leading zeros (the build script stores them this way). */
export const normBarcode = (code: string) => code.replace(/\D/g, '').replace(/^0+/, '');
/** The barcode piece: digits 2–4 from the end (the last digit is a check digit, so these spread evenly). */
export const upcKey = (norm: string) => norm.padStart(4, '0').slice(-4, -1);

/** Looks a barcode up in the USDA list. `undefined` when it is not there or the piece can't be reached (then try Open Food Facts). */
export async function lookupBranded(codes: string[]): Promise<BrandedRow | undefined> {
  try {
    const m = await loadManifest();
    for (const c of codes) {
      const n = normBarcode(c);
      const key = upcKey(n);
      if (!n || !m.upc.includes(key)) continue;
      const rows = await getJson<BrandedRow[]>(`${base()}${m.release}/upc/${key}.json`);
      const hit = rows.find((r) => r[7] === n);
      if (hit) return hit;
    }
  } catch {
    /* offline or not built: fall back to Open Food Facts */
  }
  return undefined;
}

/** How long a search waits for brand foods before showing the rest (owner decision, workflow 46: the list appears once). */
export const BRAND_WAIT_MS = 4000;
/** Offline (workflow 61): a part saved on the phone answers at once, so don't wait 4 s for one that isn't. */
export const OFFLINE_WAIT_MS = 500;
/** Online, a brand part is fetched only once typing pauses this long, so "cho…" doesn't pull a big part mid-word (workflow 61). */
export const TYPING_PAUSE_MS = 400;
export const brandWaitMs = (online: boolean) => (online ? BRAND_WAIT_MS : OFFLINE_WAIT_MS);

export type BrandWait = 'ready' | 'waiting' | 'failed' | 'gaveUp' | 'offline';
/** Where a search stands with its brand part. `timedOut`: brandWaitMs has passed for these letters. */
export function brandWaitState({ cached, error, online, timedOut }: { cached: boolean; error: boolean; online: boolean; timedOut: boolean }): BrandWait {
  if (cached) return 'ready';
  if (error) return 'failed';
  if (!timedOut) return 'waiting';
  return online ? 'gaveUp' : 'offline';
}
