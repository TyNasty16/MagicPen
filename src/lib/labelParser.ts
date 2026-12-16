/**
 * Nutrition-label reader, the text half (workflow 66): turns the text read from a US Nutrition Facts panel into numbers.
 * Pure: no camera, no Tesseract, no page. Whatever reads the photo (Tesseract today, Apple's reader in an App Store
 * version later) only has to hand this its text. Every number is shown to the owner to check before anything is saved.
 */

export type LabelKey = 'kcal' | 'proteinG' | 'carbsG' | 'fatG' | 'fiberG';
export type LabelValues = Partial<Record<LabelKey, number>>;
export type LabelRead = {
  values: LabelValues;
  /** e.g. "2/3 cup (55g)", as printed. */
  servingText?: string;
  /** Serving weight in grams (or ml for drinks) when the label states it. */
  servingG?: number;
  servingUnit?: 'g' | 'ml';
  /** Fields that were found but look shaky (no unit, "less than", odd size): shown marked for a closer look. */
  unsure: LabelKey[];
};

/** Common misreads inside numbers: O→0, l/I/|→1, S→5 (only next to digits), and "Og" → "0g". */
function fixDigits(s: string): string {
  return s
    .replace(/\b[oO](?=\s?g\b)/g, '0')
    .replace(/(?<=\d)[oO]|[oO](?=\d)/g, '0')
    .replace(/(?<=\d)[lI|]|[lI|](?=\d)/g, '1')
    .replace(/(?<=\d)S|S(?=\d)/g, '5');
}

// "1,200" is a thousands separator on US labels; any other comma is a decimal point.
const NUM = String.raw`(\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:[.,]\d+)?)`;
const toNum = (s: string) => Number(/^\d{1,3}(?:,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.'));

/** Lines of the panel, tidied: spacing collapsed, digit misreads fixed. */
function lines(text: string): string[] {
  return text.split(/\r?\n/).map((l) => fixDigits(l.replace(/\s+/g, ' ').trim())).filter(Boolean);
}

/** Grams on a nutrient line: "Total Fat 8g 10%" → 8. A bare number (no "g") is taken but marked unsure; "%" numbers are skipped. */
function gramsAfter(rest: string): { n: number; sure: boolean } | undefined {
  const less = /less than|</i.test(rest);
  const withUnit = new RegExp(String.raw`${NUM}\s*g\b`, 'i').exec(rest.replace(/\d+(?:[.,]\d+)?\s*mg\b/gi, ''));
  if (withUnit) return { n: toNum(withUnit[1]), sure: !less };
  const bare = new RegExp(String.raw`${NUM}(?!\s*%|\d)`).exec(rest);
  return bare ? { n: toNum(bare[1]), sure: false } : undefined;
}

// Each nutrient: the line must start with its name. Saturated and trans fat, added sugars and the like never match "fat" or "carbs".
const NUTRIENTS: [LabelKey, RegExp][] = [
  ['fatG', /^(?:total )?fat\b(.*)$/i],
  ['carbsG', /^(?:total )?carb(?:ohydrates?|s)?\.?(?=\s|\d|$)(.*)$/i],
  ['fiberG', /^(?:dietary )?fib(?:er|re)\b(.*)$/i],
  ['proteinG', /^protein\b(.*)$/i],
];

export function parseLabel(text: string): LabelRead {
  const ls = lines(text);
  const values: LabelValues = {};
  const unsure = new Set<LabelKey>();

  // Calories: the first line with the word "Calories" (OCR may join it to "Amount per serving"), skipping "Calories from Fat"
  // and the footnote ("2,000 calories a day"). The number may sit alone on the next line.
  for (let i = 0; i < ls.length && values.kcal === undefined; i++) {
    const m = /\bcalories\b(?!\s*from)(.*)$/i.exec(ls[i]);
    if (!m || /a day|daily|diet/i.test(ls[i])) continue;
    const here = new RegExp(String.raw`^\D*?${NUM}(?!\s*%)`).exec(m[1]);
    const next = !here && i + 1 < ls.length ? new RegExp(String.raw`^${NUM}$`).exec(ls[i + 1]) : null;
    const hit = here ?? next;
    if (hit) values.kcal = toNum(hit[1]);
  }

  // Each nutrient is read from its first line only: a later line (such as the "Fat 9 · Carbohydrate 4" footer) never stands in.
  const seen = new Set<LabelKey>();
  for (const l of ls) {
    for (const [key, re] of NUTRIENTS) {
      if (seen.has(key)) continue;
      const m = re.exec(l);
      if (!m) continue;
      seen.add(key);
      const g = gramsAfter(m[1]);
      if (!g) continue;
      values[key] = g.n;
      if (!g.sure) unsure.add(key);
    }
  }

  // Serving size: "Serving size 2/3 cup (55g)"; the size may sit on the next line.
  let servingText: string | undefined;
  for (let i = 0; i < ls.length && !servingText; i++) {
    const m = /^serving size\b:?\s*(.*)$/i.exec(ls[i]);
    if (m) servingText = (m[1] || ls[i + 1] || '').trim() || undefined;
  }
  let servingG: number | undefined;
  let servingUnit: 'g' | 'ml' | undefined;
  const w = servingText && new RegExp(String.raw`${NUM}\s*(g|ml|mL)\b(?![a-z])`).exec(servingText);
  if (w) {
    servingG = toNum(w[1]);
    servingUnit = w[2].toLowerCase() === 'ml' ? 'ml' : 'g';
  }

  for (const k of outOfBounds(values, servingG)) unsure.add(k);
  return { values, servingText, servingG, servingUnit, unsure: [...unsure] };
}

/** Values no single serving can have (more grams than the serving weighs, over 1,500 kcal): marked for a check, never changed. */
export function outOfBounds(v: LabelValues, servingG?: number): LabelKey[] {
  const out: LabelKey[] = [];
  if (v.kcal !== undefined && v.kcal > 1500) out.push('kcal');
  for (const k of ['proteinG', 'carbsG', 'fatG', 'fiberG'] as const) {
    const n = v[k];
    if (n !== undefined && (n > 200 || (servingG !== undefined && n > servingG))) out.push(k);
  }
  if (v.fiberG !== undefined && v.carbsG !== undefined && v.fiberG > v.carbsG && !out.includes('fiberG')) out.push('fiberG');
  return out;
}

/**
 * Calorie check: 4 kcal per gram of protein and carbs, 9 per gram of fat, against the stated calories.
 * Labels round, and fiber counts less, so up to 15 % (at least 20 kcal) apart is fine.
 * Returns false only when all four numbers are there and they disagree; missing numbers are flagged elsewhere.
 */
export function caloriesAddUp(v: LabelValues): boolean {
  const { kcal, proteinG, carbsG, fatG } = v;
  if (kcal === undefined || proteinG === undefined || carbsG === undefined || fatG === undefined) return true;
  const est = 4 * proteinG + 4 * carbsG + 9 * fatG;
  return Math.abs(est - kcal) <= Math.max(0.15 * kcal, 20);
}

/** Scales per-serving numbers to another amount (e.g. 100 g), rounded to 1 decimal (calories whole). */
export function scaleValues(v: LabelValues, factor: number): LabelValues {
  const out: LabelValues = {};
  for (const [k, n] of Object.entries(v) as [LabelKey, number][]) out[k] = k === 'kcal' ? Math.round(n * factor) : Math.round(n * factor * 10) / 10;
  return out;
}
