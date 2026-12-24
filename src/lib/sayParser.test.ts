import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { combineFoods, type UsdaFile } from './foodSearch';
import { lineValues, parseSaid, SPOKEN, type OwnFood } from './sayParser';

const foods = combineFoods(JSON.parse(readFileSync('public/data/usda-foods.json', 'utf8')) as UsdaFile);
const own: OwnFood[] = [
  { name: 'Coffee, black', kcal: 2, proteinG: 0, carbsG: 0, fatG: 0, servingDesc: '1 cup' },
  { name: 'Protein shake', kcal: 160, proteinG: 30, carbsG: 5, fatG: 2 },
];
const said = (t: string) => parseSaid(t, foods, own);
const brief = (t: string) => said(t).lines.map((l) => [l.food?.kind === 'mine' ? `mine:${l.food.v.name}` : l.food?.p.name ?? `none:${l.phrase}`, l.servings, l.amount, l.assumed]);

describe('Say it parser (workflow 70): one row per rule', () => {
  it('every spoken-name food is in the list', () => {
    for (const n of Object.values(SPOKEN)) expect(foods.some((f) => f[0] === n), n).toBe(true);
  });
  it('number word + plural + meal word', () => {
    expect(said('two eggs and a banana for breakfast').meal).toBe('breakfast');
    expect(brief('two eggs and a banana for breakfast')).toEqual([['Egg, whole, boiled or poached', 2, 50, false], ['Banana, raw', 1, expect.any(Number), false]]);
  });
  it('unit picks the matching portion ("a slice of toast")', () => {
    const [l] = said('a slice of toast').lines;
    expect(l.food?.kind === 'list' && l.food.p.name).toBe('Bread, white, toasted');
    expect(l.portionLabel).toMatch(/medium or regular slice/);
  });
  it('size word picks that size', () => {
    expect(said('a large slice of toast').lines[0].portionLabel).toMatch(/large or thick slice/);
  });
  it('weights are grams ("150g chicken", "4 oz salmon")', () => {
    expect(brief('150g chicken, 4 oz salmon')).toEqual([[SPOKEN.chicken, 1, 150, false], [SPOKEN.salmon, 1, 113.4, false]]);
  });
  it('fractions and halves ("1/2 cup rice", "one and a half cups of rice", "half a bagel")', () => {
    expect(said('1/2 cup rice').lines[0].servings).toBe(0.5);
    expect(said('one and a half cups of rice').lines[0].servings).toBe(1.5);
    expect(said('half a bagel').lines[0].servings).toBe(0.5);
  });
  it('no amount said: portion is "assumed"', () => {
    const [l] = said('butter').lines;
    expect(l.assumed).toBe(true);
    expect(l.servings).toBe(1);
  });
  it('own foods beat the list on a name match', () => {
    expect(brief('a coffee and a protein shake')).toEqual([['mine:Coffee, black', 1, 1, false], ['mine:Protein shake', 1, 1, false]]);
  });
  it('"with", commas and filler words split and drop cleanly', () => {
    expect(said('I had toast with butter, and an apple').lines.map((l) => l.phrase)).toEqual(['toast', 'butter', 'apple']);
  });
  it('a word with no match lands in Not found, not a wrong food', () => {
    const [l] = said('a bowl of flurbleberries').lines;
    expect(l.food).toBeUndefined();
  });
  it('plain names prefer the generic food over restaurant items and mixed dishes', () => {
    expect(brief('an apple')[0][0]).toBe('Apple, raw');
    expect(brief('hash brown')[0][0]).toMatch(/^Potato, hash brown/);
  });
  it('values follow the amount: two eggs is twice one portion', () => {
    const [l] = said('two eggs').lines;
    const v = lineValues(l)!;
    expect(v.servingDesc).toBe('1 egg (50 g)');
    expect(v.kcal).toBeGreaterThan(50);
    expect(lineValues(said('flurbleberries').lines[0])).toBeUndefined();
  });
  it('empty or filler-only sentences give no lines', () => {
    expect(said('').lines).toEqual([]);
    expect(said('I had some for lunch').lines).toEqual([]);
    expect(said('I had some for lunch').meal).toBe('lunch');
  });
});

describe('Say it parser: plurals, dishes said with "and", odd units', () => {
  it('plural-named foods and spoken dish names', () => {
    expect(brief('blueberries')[0][0]).toBe('Blueberries, raw');
    expect(brief('a cheeseburger and fries').map((r) => r[0])).toEqual(['Cheeseburger, NFS', SPOKEN.fries]);
  });
  it('"mac and cheese" stays one food', () => {
    expect(brief('mac and cheese and an apple').map((r) => r[0])).toEqual([SPOKEN['mac cheese'], 'Apple, raw']);
  });
  it('a handful is about 30 g; a unit no portion fits is marked assumed', () => {
    expect(brief('a handful of almonds')[0].slice(1)).toEqual([1, 30, false]);
    expect(said('a can of banana').lines[0].assumed).toBe(true);
  });
});

describe('Say it parser: review cases (workflow 70)', () => {
  it('quarters and written fractions', () => {
    const q = said('a quarter cup of almonds').lines[0];
    expect([q.servings, q.portionLabel === undefined || /cup/.test(q.portionLabel)]).toEqual([0.25, true]);
    expect(said('1½ cups rice').lines[0].servings).toBe(1.5);
    expect(said('½ cup rice').lines[0].servings).toBe(0.5);
  });
  it('a bare count uses a "1 nut" / "1 fruit" portion; a count no portion fits is marked', () => {
    expect(said('5 almonds').lines[0].portionLabel).toBe('1 nut');
    expect(said('half an avocado').lines[0].portionLabel).toBe('1 fruit');
  });
  it('numbers that are not amounts', () => {
    expect(said('2% milk').lines[0].servings).toBe(1);
    expect(said('a 7up').lines[0].phrase).toBe('7up');
    const big = said('100 calories of nuts').lines[0];
    expect([big.servings, big.assumed]).toEqual([1, true]);
    expect(said('1,000 ml water').lines[0].amount).toBe(1000);
    expect(said('1/0 eggs').lines[0].servings).toBe(1);
  });
  it('meal words only where they name the meal', () => {
    expect(said('a dinner roll').meal).toBeUndefined();
    expect(said('a dinner roll').lines[0].phrase).toBe('dinner roll');
    expect(said('lunch was a banana').meal).toBe('lunch');
    expect(said('a banana at snack').meal).toBe('snack');
  });
  it('more dishes said with "and"; an amount with no food is Not found', () => {
    expect(said('ham and cheese sandwich').lines).toHaveLength(1);
    expect(brief('coffee with half and half')[1][0]).toBe('Cream, half and half');
    expect(said('eggs and two').lines[1].food).toBeUndefined();
  });
  it('own foods match whole words only', () => {
    expect(parseSaid('an egg', foods, [{ name: 'Eggplant', kcal: 20, proteinG: 1, carbsG: 4, fatG: 0 }]).lines[0].food?.kind).toBe('list');
  });
});
