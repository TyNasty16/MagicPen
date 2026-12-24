/**
 * "Say it" (workflow 70): turns a typed or dictated sentence ("two eggs and a slice of toast for breakfast")
 * into food lines, on this phone only — no AI, no key, no network. The owner checks every line before anything is logged.
 */
import type { FoodValues, Meal } from '../db/db';
import { SERVINGS_MAX } from './nutrition';
import { fromUsda, isRestaurant, matches, pickValues, searchFoods, words, type Pickable, type UsdaFood } from './foodSearch';

/** A food the owner already uses (My Foods or Recent): its values are per serving. */
export type OwnFood = FoodValues & { steadyId?: string };

export type SayFood = { kind: 'list'; p: Pickable } | { kind: 'mine'; v: OwnFood };

export interface SayLine {
  phrase: string; // the words this line came from, minus amounts
  food?: SayFood; // none: "Not found"
  servings: number; // how many portions (list) or servings (own food)
  amount: number; // list foods: amount in the food's unit for one portion
  portionLabel?: string; // list foods: the portion chosen, e.g. "1 medium or regular slice"
  assumed: boolean; // no amount or unit was said, so the portion is a guess
}

export interface SayResult { meal?: Meal; lines: SayLine[] }

const NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  couple: 2, dozen: 12, half: 0.5, quarter: 0.25,
};
/** Spoken unit → words a portion label may use, or grams per unit for weights. */
const UNITS: Record<string, { label?: string[]; grams?: number; fallbackG?: number }> = {
  g: { grams: 1 }, gram: { grams: 1 }, grams: { grams: 1 },
  ml: { grams: 1 }, milliliter: { grams: 1 }, milliliters: { grams: 1 }, millilitre: { grams: 1 }, millilitres: { grams: 1 },
  oz: { grams: 28.35 }, ounce: { grams: 28.35 }, ounces: { grams: 28.35 },
  kg: { grams: 1000 }, lb: { grams: 453.6 }, lbs: { grams: 453.6 }, pound: { grams: 453.6 }, pounds: { grams: 453.6 },
  cup: { label: ['cup'] }, cups: { label: ['cup'] },
  slice: { label: ['slice'] }, slices: { label: ['slice'] },
  tablespoon: { label: ['tablespoon', 'tbsp'] }, tablespoons: { label: ['tablespoon', 'tbsp'] }, tbsp: { label: ['tablespoon', 'tbsp'] },
  teaspoon: { label: ['teaspoon', 'tsp'] }, teaspoons: { label: ['teaspoon', 'tsp'] }, tsp: { label: ['teaspoon', 'tsp'] },
  piece: { label: ['piece'] }, pieces: { label: ['piece'] },
  bowl: { label: ['bowl', 'cup'] }, bowls: { label: ['bowl', 'cup'] },
  glass: { label: ['glass', 'cup'], fallbackG: 240 }, glasses: { label: ['glass', 'cup'], fallbackG: 240 },
  can: { label: ['can'] }, cans: { label: ['can'] }, bottle: { label: ['bottle'] }, bottles: { label: ['bottle'] },
  scoop: { label: ['scoop'] }, scoops: { label: ['scoop'] }, bar: { label: ['bar'] }, bars: { label: ['bar'] },
  container: { label: ['container'] }, containers: { label: ['container'] }, handful: { grams: 30 }, handfuls: { grams: 30 },
  pat: { label: ['pat'] }, pats: { label: ['pat'] },
};
const SIZES = new Set(['small', 'medium', 'large', 'big', 'regular']);
const FILLER = new Set(['i', 'had', 'ate', 'have', 'eaten', 'drank', 'drink', 'just', 'some', 'of', 'the', 'my', 'about', 'around', 'also', 'then', 'was', 'were', 'today', 'this', 'morning', 'for', 'at', 'as', 'a', 'an', 'and']);
const MEAL_WORDS: Record<string, Meal> = { breakfast: 'breakfast', brunch: 'breakfast', lunch: 'lunch', dinner: 'dinner', supper: 'dinner', snack: 'snack', snacks: 'snack' };

/**
 * Spoken name → the list food usually meant. Only used when that name is in the list; otherwise the normal search decides.
 * Keep short: each entry is a common word whose plain search would land on a mixed dish (e.g. "egg" → "Egg burrito").
 */
export const SPOKEN: Record<string, string> = {
  egg: 'Egg, whole, boiled or poached',
  toast: 'Bread, white, toasted',
  bread: 'Bread, white',
  coffee: 'Coffee, brewed',
  tea: 'Tea, hot, leaf, black',
  butter: 'Butter, NFS',
  rice: 'Rice, white, cooked, no added fat',
  chicken: 'Chicken breast, baked, broiled, or roasted, skin not eaten, from raw',
  'chicken breast': 'Chicken breast, baked, broiled, or roasted, skin not eaten, from raw',
  'greek yogurt': 'Yogurt, Greek, nonfat milk, plain',
  salmon: 'Fish, salmon, baked or broiled',
  cheese: 'Cheese, Cheddar',
  water: 'Water, bottled, plain',
  pasta: 'Pasta, cooked',
  milk: 'Milk, NFS',
  fries: 'Potato, french fries, NFS',
  'french fries': 'Potato, french fries, NFS',
  'mac cheese': 'Macaroni or noodles with cheese',
  'macaroni cheese': 'Macaroni or noodles with cheese',
  'peanut butter jelly': 'Peanut butter and jelly sandwich, NFS',
  halfnhalf: 'Cream, half and half',
};
/** Dishes said with "and" that are one food, so the "and" must not split them. */
const COMPOUNDS = /\b(mac|macaroni|peanut butter|fish|bread|ham|egg|salt) (?:and|n|'n') (cheese|jelly|chips|butter|vinegar)\b/g;
const MEAL_RE = 'breakfast|brunch|lunch|dinner|supper|snacks?';
/** A meal word counts only where it names the meal ("for lunch", "dinner was", or at either end), so "dinner roll" stays a food. */
const MEAL_AT = [new RegExp(`\\b(?:for|at|during|as(?: an?)?)\\s+(${MEAL_RE})\\b`), new RegExp(`^\\s*(${MEAL_RE})\\b\\s*(?:was|:|-)?`), new RegExp(`\\b(${MEAL_RE})\\s*[.!]?\\s*$`)];
/** Unicode fractions, as dictation sometimes writes them ("1½ cups"). */
const VULGAR: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

const singular = (w: string) => (w.endsWith('ies') && w.length > 4 ? `${w.slice(0, -3)}y` : w.endsWith('oes') ? w.slice(0, -2) : w.endsWith('s') && !w.endsWith('ss') && w.length > 3 ? w.slice(0, -1) : w);

/** Reads the meal word ("for breakfast", "lunch was") and splits the rest into food phrases. */
function splitSentence(text: string): { meal?: Meal; parts: string[] } {
  let meal: Meal | undefined;
  let cleaned = text.toLowerCase().replace(COMPOUNDS, '$1 $2').replace(/\bhalf (?:and|n|'n') half\b/g, 'halfnhalf'); // one word, so "half" isn't read as an amount
  for (const re of MEAL_AT) cleaned = cleaned.replace(re, (_, w: string) => { meal ??= MEAL_WORDS[w]; return ' '; });
  const parts = cleaned
    .replace(/(\d*)\s*([½¼¾⅓⅔])/g, (_, d: string, f: string) => ` ${Number(d || 0) + VULGAR[f]} `)
    .replace(/(\d),(\d{3})\b/g, '$1$2') // "1,000 ml"
    .replace(/(\d)\s*\/\s*(\d)/g, '$1/$2')
    .split(/,|;|\.(?!\d)|&|\+|\band then\b|\bwith\b|\bplus\b|\band\b(?! a (?:half|quarter)\b)/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { meal, parts };
}

interface Amount { count?: number; unit?: string; size?: string; rest: string[] }

/** Pulls the amount ("1.5", "two", "half a", "one and a half"), unit and size words off a phrase. */
export function readAmount(phrase: string): Amount {
  // "150g" → "150 g", but "7up" stays a name; "2%" stays a name word ("2% milk").
  const toks = phrase.replace(/(\d)(g|kg|ml|oz|lbs?)\b/g, '$1 $2').split(/[^a-z0-9.%/]+/).filter(Boolean);
  let count: number | undefined;
  let unit: string | undefined;
  let size: string | undefined;
  const rest: string[] = [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (/^\d+(\.\d+)?%$/.test(t)) { rest.push(t.slice(0, -1)); continue; }
    const frac = /^(\d+)\/(\d+)$/.exec(t);
    const n = frac ? Number(frac[1]) / Number(frac[2]) : /^\d+(\.\d+)?$/.test(t) ? Number(t) : NUMBERS[t];
    if (n !== undefined && rest.length === 0 && !unit) {
      if (t === 'half' && count !== undefined) count += 0.5; // "one and a half", "a half"
      else if (t === 'quarter' && count !== undefined) count += 0.25; // "one and a quarter"
      else if (t === 'a' && (toks[i + 1] === 'half' || toks[i + 1] === 'quarter')) continue;
      else if ((t === 'a' || t === 'an') && count !== undefined) continue;
      else if (t === 'dozen' && count !== undefined) count *= 12;
      else count = count === undefined ? n : count;
      continue;
    }
    if (t === 'and' && count !== undefined && toks[i + 1] === 'a' && (toks[i + 2] === 'half' || toks[i + 2] === 'quarter')) continue;
    if (UNITS[t] && rest.length === 0 && !unit) { unit = t; continue; }
    if (SIZES.has(t) && rest.length === 0) { size = t === 'big' ? 'large' : t === 'regular' ? 'medium' : t; continue; }
    if (FILLER.has(t)) continue;
    rest.push(t);
  }
  if (count !== undefined && !(Number.isFinite(count) && count > 0)) count = undefined; // "0 eggs", "1/0"
  return { count, unit, size, rest };
}

/** The list food a phrase most likely means: the spoken-name table first, then the plainest generic match. */
export function bestListFood(foods: UsdaFood[], phrase: string): UsdaFood | undefined {
  const raw = words(phrase);
  const key = raw.map(singular).join(' ');
  const spoken = SPOKEN[raw.join(' ')] ?? SPOKEN[key];
  const named = spoken && foods.find((f) => f[0] === spoken);
  if (named) return named;
  // Search as said ("blueberries" finds "Blueberries, raw") and as singular ("eggs" finds "Egg, …").
  const hits = [...new Set([...searchFoods(foods, raw.join(' '), 60), ...searchFoods(foods, key, 60)])];
  if (hits.length === 0) return undefined;
  const q = raw;
  const said = (lead: string[], qs: string[]) => lead.length === qs.length && qs.every((x) => lead.some((y) => matches(y, x)));
  const score = (f: UsdaFood) => {
    const w = words(f[0]);
    const lead = words(f[0].split(',')[0]);
    let s = w.length - q.length; // fewer extra words is plainer
    if (said(lead, q) || said(lead, key.split(' '))) s -= 4; // "Banana, raw" for "banana"
    if (w.includes('nfs')) s -= 3;
    if (w.includes('raw')) s -= 2;
    if (isRestaurant(f)) s += 10;
    return s;
  };
  return hits.map((f) => ({ f, s: score(f) })).sort((a, b) => a.s - b.s || a.f[0].length - b.f[0].length)[0].f;
}

/** One of the owner's own foods whose name is the phrase (allowing one extra word, e.g. "coffee" → "Coffee, black"). */
export function ownFood(own: OwnFood[], phrase: string): OwnFood | undefined {
  const q = words(phrase).map(singular);
  if (q.length === 0) return undefined;
  let best: { f: OwnFood; extra: number } | undefined;
  for (const f of own) {
    const w = words(f.name);
    if (!q.every((x) => w.some((y) => singular(y) === x))) continue; // whole words: "egg" is not "Eggplant"
    const extra = w.length - q.length;
    if (extra <= 1 && (!best || extra < best.extra)) best = { f, extra };
  }
  return best?.f;
}

/** The portion of a list food that best fits the spoken unit, size and food word ("1 egg", "1 medium or regular slice"). */
export function pickPortion(p: Pickable, phrase: string, unit?: string, size?: string, counted = true): [string, number, boolean] {
  const ps = p.portions.slice(0, -1); // the trailing "100 g" is only a fallback
  if (ps.length === 0) return [...p.portions[p.portions.length - 1], false];
  // The food word picks "1 egg" only when a count was said ("two eggs"); plain "fries" means a helping, not one fry.
  // With a bare count, a "1 fruit" / "1 nut" / "1 item" portion fits too ("half an avocado", "5 almonds").
  const want = unit ? UNITS[unit]?.label ?? [] : counted ? [...words(phrase).map(singular), 'fruit', 'nut', 'item', 'whole', 'each'] : [];
  const sizeOf = (l: string) => (size && l.includes(size) ? 20 : 0) + (!size && (l.includes('medium') || l.includes('regular')) ? 1 : 0);
  const scored = ps.map((x, i) => ({ x, i, s: (want.some((w) => words(x[0]).some((y) => y.startsWith(w))) ? 10 : 0) + sizeOf(x[0].toLowerCase()) }));
  scored.sort((a, b) => b.s - a.s || a.i - b.i);
  if (scored[0].s >= 10) return [...scored[0].x, true];
  // Nothing fits the unit or food word: guess a usual helping, skipping crumb-sized ("1 berry", "1 fry") and huge ("1 cup" of butter) portions.
  const usual = scored.filter(({ x }) => x[1] >= 15 && (p.per100.kcal * x[1]) / 100 <= 500);
  if (!unit && usual.length) return [...usual[0].x, false];
  return [...scored[0].x, false];
}

/** Turns one phrase into a line: own foods first, then the Steady food list. */
export function lineFor(phrase: string, foods: UsdaFood[], own: OwnFood[]): SayLine | undefined {
  const a = readAmount(phrase);
  const name = a.rest.join(' ');
  // Only an amount ("two", "a cup") with no food word: show it as Not found rather than dropping it.
  if (!name) return a.count !== undefined || a.unit ? { phrase: phrase.trim(), servings: 1, amount: 0, assumed: false } : undefined;
  const said = a.count !== undefined || a.unit !== undefined;
  // A count past the servings limit is more likely a misheard number ("100 calories of nuts"): one serving, marked.
  const tooMany = (a.count ?? 1) > SERVINGS_MAX && !(a.unit && UNITS[a.unit].grams);
  const count = tooMany ? 1 : a.count ?? 1;
  const unitInfo = a.unit ? UNITS[a.unit] : undefined;
  const mine = unitInfo?.grams ? undefined : ownFood(own, name);
  if (mine) return { phrase: name, food: { kind: 'mine', v: mine }, servings: count, amount: 1, assumed: !said || tooMany };
  const row = bestListFood(foods, name);
  if (!row) return { phrase: name, servings: count, amount: 0, assumed: false };
  const p = fromUsda(row);
  if (unitInfo?.grams) return { phrase: name, food: { kind: 'list', p }, servings: 1, amount: Math.round(count * unitInfo.grams * 10) / 10, assumed: false };
  const [label, grams, fits] = pickPortion(p, name, a.unit, a.size, a.count !== undefined);
  // A unit with no matching portion: a glass is about 240 ml; otherwise keep the first portion and mark it assumed.
  if (a.unit && !fits && unitInfo?.fallbackG) return { phrase: name, food: { kind: 'list', p }, servings: 1, amount: count * unitInfo.fallbackG, assumed: false };
  // Marked when nothing was said, or the said unit or count fits no portion ("5" × a 50 g package).
  return { phrase: name, food: { kind: 'list', p }, servings: count, amount: grams, portionLabel: label, assumed: !said || !fits || tooMany };
}

/** The whole sentence → meal (if said) and lines, in the order spoken. */
export function parseSaid(text: string, foods: UsdaFood[], own: OwnFood[]): SayResult {
  const { meal, parts } = splitSentence(text);
  const lines = parts.map((s) => lineFor(s, foods, own)).filter((l): l is SayLine => !!l);
  return { meal, lines };
}

/** Values for one serving of a line, as a log entry stores them; undefined for a "Not found" line. */
export function lineValues(l: SayLine): (FoodValues & { steadyId?: string }) | undefined {
  if (!l.food) return undefined;
  if (l.food.kind === 'mine') return l.food.v;
  const v = pickValues(l.food.p, l.amount, l.portionLabel);
  return v ? { ...v, carbsG: v.carbsG ?? 0, fatG: v.fatG ?? 0 } : undefined;
}
