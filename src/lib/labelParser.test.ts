// Workflow 66: reading the text of a US Nutrition Facts panel. Eight label texts as Tesseract tends to return them, plus the calorie check.
import { describe, expect, it } from 'vitest';
import { caloriesAddUp, outOfBounds, parseLabel, scaleValues } from './labelParser';

const CEREAL = `Nutrition Facts
8 servings per container
Serving size 2/3 cup (55g)
Amount per serving
Calories 230
% Daily Value*
Total Fat 8g 10%
Saturated Fat 1g 5%
Trans Fat 0g
Cholesterol 0mg 0%
Sodium 160mg 7%
Total Carbohydrate 37g 13%
Dietary Fiber 4g 14%
Total Sugars 12g
Includes 10g Added Sugars 20%
Protein 3g
* The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.`;

describe('parseLabel (workflow 66)', () => {
  it('1. reads the standard US panel', () => {
    const r = parseLabel(CEREAL);
    expect(r.values).toEqual({ kcal: 230, fatG: 8, carbsG: 37, fiberG: 4, proteinG: 3 });
    expect(r.servingText).toBe('2/3 cup (55g)');
    expect(r.servingG).toBe(55);
    expect(r.unsure).toEqual([]);
  });

  it('2. never takes saturated or trans fat, added sugars or the 2,000-calorie footnote', () => {
    const r = parseLabel('Saturated Fat 1g\nTrans Fat 0g\nTotal Fat 12g\n2,000 calories a day is used for general nutrition advice.\nCalories 180');
    expect(r.values.fatG).toBe(12);
    expect(r.values.kcal).toBe(180);
  });

  it('3. calories on the line after the word (the big type is often split)', () => {
    expect(parseLabel('Amount per serving\nCalories\n140\nTotal Fat 7g').values.kcal).toBe(140);
  });

  it('4. old labels: skips "Calories from Fat"', () => {
    const r = parseLabel('Calories 250 Calories from Fat 110\nTotal Fat 12g\nTotal Carbohydrate 31g\nProtein 5g');
    expect(r.values).toMatchObject({ kcal: 250, fatG: 12, carbsG: 31, proteinG: 5 });
  });

  it('5. fixes digit misreads (O for 0, l for 1) and short names ("Total Carb.")', () => {
    const r = parseLabel('Calories 2l0\nTotal Fat Og\nTotal Carb. 4Og\nProtein l2g');
    expect(r.values).toMatchObject({ kcal: 210, fatG: 0, carbsG: 40, proteinG: 12 });
  });

  it('6. a number with no "g", or "less than 1g", is kept but marked to check', () => {
    const r = parseLabel('Calories 90\nTotal Fat 2\nDietary Fiber less than 1g\nProtein 4g');
    expect(r.values).toMatchObject({ fatG: 2, fiberG: 1, proteinG: 4 });
    expect(r.unsure.sort()).toEqual(['fatG', 'fiberG']);
  });

  it('7. drinks: serving size in ml, on its own line', () => {
    const r = parseLabel('Serving size\n1 can (355 mL)\nCalories 140\nTotal Fat 0g\nTotal Carbohydrate 39g\nProtein 0g');
    expect(r).toMatchObject({ servingText: '1 can (355 mL)', servingG: 355, servingUnit: 'ml' });
    expect(r.values.carbsG).toBe(39);
  });

  it('8. a poor read gives what it found and nothing invented', () => {
    const r = parseLabel('Nutr tion Fac s\nProtein 21g\n%Daily Value');
    expect(r.values).toEqual({ proteinG: 21 });
    expect(r.servingText).toBeUndefined();
  });
});

describe('parseLabel, from the code review (workflow 66)', () => {
  it('reads "1,200" as twelve hundred, not 1.2', () => {
    expect(parseLabel('Calories 1,200\nTotal Fat 2,5g').values).toMatchObject({ kcal: 1200, fatG: 2.5 });
  });
  it('finds calories joined to "Amount per serving", and ignores the footnote', () => {
    expect(parseLabel('2,000 calories a day is used for general nutrition advice.\nAmount per serving Calories 230').values.kcal).toBe(230);
    expect(parseLabel('Calories\n10%').values.kcal).toBeUndefined();
  });
  it('never reads a nutrient from a later line once its own line was found (the "Fat 9" footer)', () => {
    const r = parseLabel('Total Fat\nTotal Carbohydrate 37g\nProtein 3g\nFat 9 Carbohydrate 4 Protein 4');
    expect(r.values.fatG).toBeUndefined();
    expect(r.values).toMatchObject({ carbsG: 37, proteinG: 3 });
  });
});

describe('calorie check and bounds (workflow 66)', () => {
  it('the cereal adds up; a protein misread (8 for 3) does not', () => {
    expect(caloriesAddUp({ kcal: 230, proteinG: 3, carbsG: 37, fatG: 8 })).toBe(true); // 12 + 148 + 72 = 232
    expect(caloriesAddUp({ kcal: 230, proteinG: 38, carbsG: 37, fatG: 8 })).toBe(false);
  });
  it('missing numbers are not called a mismatch; tiny foods get a 20 kcal margin', () => {
    expect(caloriesAddUp({ kcal: 230, proteinG: 3 })).toBe(true);
    expect(caloriesAddUp({ kcal: 10, proteinG: 0, carbsG: 0, fatG: 0 })).toBe(true);
    expect(caloriesAddUp({ kcal: 40, proteinG: 0, carbsG: 0, fatG: 0 })).toBe(false);
  });
  it('marks grams over the serving weight, fiber over carbs, and over 1,500 kcal', () => {
    expect(outOfBounds({ proteinG: 60, kcal: 1600, fiberG: 9, carbsG: 4 }, 55).sort()).toEqual(['fiberG', 'kcal', 'proteinG']);
  });
  it('scales to 100 g', () => {
    expect(scaleValues({ kcal: 230, proteinG: 3, fatG: 8 }, 100 / 55)).toEqual({ kcal: 418, proteinG: 5.5, fatG: 14.5 });
  });
});
