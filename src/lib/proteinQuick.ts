// Protein quick add on Home (workflow 43): one tap logs the owner's own amount of protein.
import type { FoodLogEntry, Profile } from '../db/db';

export const PROTEIN_QUICK_DEFAULT = 25;
export const PROTEIN_QUICK_MIN = 1;
export const PROTEIN_QUICK_MAX = 100;
export const PROTEIN_QUICK_NAME = 'Protein (quick add)';

/** The amount to add, in whole grams, kept to 1–100 g; missing or unreadable means 25 g. */
export function proteinQuickG(p: Pick<Profile, 'proteinQuickG'>): number {
  const g = p.proteinQuickG;
  if (g === undefined || !Number.isFinite(g)) return PROTEIN_QUICK_DEFAULT;
  return Math.min(PROTEIN_QUICK_MAX, Math.max(PROTEIN_QUICK_MIN, Math.round(g)));
}

/** The food entry one tap logs: protein only, counted at 4 kcal per gram (owner's choice). */
export const proteinQuickEntry = (g: number, date: string, now = new Date()): FoodLogEntry => ({
  name: PROTEIN_QUICK_NAME, servingDesc: `${g} g protein`, kcal: 4 * g, proteinG: g, carbsG: 0, fatG: 0,
  date, meal: 'none', servings: 1, createdAt: now.toISOString(),
});
