// Workflow 65: standard portions in the built-in generic list (everyday units first, tidied labels, up to 5).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { portionsOf, type UsdaFile } from './foodSearch';

const file = JSON.parse(readFileSync('public/data/usda-foods.json', 'utf8')) as UsdaFile;
const find = (name: string) => file.foods.find((f) => f[0] === name);
function labels(name: string) {
  const f = find(name);
  expect(f, name).toBeDefined();
  return portionsOf(f!).map(([l]) => l);
}

describe('standard portions (workflow 65)', () => {
  it('each food has at most 5 portions, none repeated, with tidy labels', () => {
    for (const f of file.foods) {
      const ps = f.slice(6) as [string, number][];
      expect(ps.length, f[0]).toBeLessThanOrEqual(5);
      expect(new Set(ps.map(([l]) => l.toLowerCase())).size, f[0]).toBe(ps.length);
      for (const [l, g] of ps) {
        expect(l, f[0]).not.toMatch(/\bNFS\b|yields/);
        expect(g, f[0]).toBeGreaterThan(0);
      }
    }
  });

  it('puts the everyday unit first and keeps a cup', () => {
    expect(labels('Banana, raw')[0]).toBe('1 banana');
    expect(labels('Banana, raw')).toContain('1 cup');
    expect(labels('Milk, whole')).toContain('1 cup');
  });

  it('never shows "1 oz yields" as plain "1 oz": it reads as the prepared amount', () => {
    const rice = find('Rice, white, cooked with fat, Puerto Rican style');
    expect(rice).toBeDefined();
    const dry = (rice!.slice(6) as [string, number][]).find(([l]) => l === 'as eaten, from 1 oz dry');
    expect(dry && dry[1]).toBeGreaterThan(28.35); // 1 oz of dry rice weighs more once cooked
  });
});
