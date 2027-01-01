import { describe, expect, it } from 'vitest';
import { FOOD_DATABASE, bestFoodMatch, normalizeFoodText, searchFoods } from './foodDatabase';
import { foodMacroFallback } from './calculators';

describe('foodDatabase', () => {
  it('contains a broad catalog with valid macro values', () => {
    expect(FOOD_DATABASE.length).toBeGreaterThan(70);
    for (const food of FOOD_DATABASE) {
      expect(food.name.trim().length).toBeGreaterThan(0);
      expect(food.calories).toBeGreaterThanOrEqual(0);
      expect(food.protein).toBeGreaterThanOrEqual(0);
      expect(food.carbs).toBeGreaterThanOrEqual(0);
      expect(food.fats).toBeGreaterThanOrEqual(0);
    }
  });

  it('ranks prefix matches first while typing', () => {
    const results = searchFoods('chick');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toBe('Chicken breast');
    expect(results.some((food) => food.name === 'Chicken thigh')).toBe(true);
  });

  it('matches multiple tokens and partial words', () => {
    expect(searchFoods('greek yog')[0].name).toBe('Greek yogurt, plain');
    expect(searchFoods('chicken bre')[0].name).toBe('Chicken breast');
    expect(searchFoods('peanut but')[0].name).toBe('Peanut butter');
  });

  it('is case- and accent-insensitive', () => {
    expect(normalizeFoodText('  Bananá  ')).toBe('banana');
    expect(searchFoods('BANANA')[0].name).toBe('Banana');
  });

  it('returns no matches for empty or unrelated queries', () => {
    expect(searchFoods('')).toEqual([]);
    expect(searchFoods('zzzznotafood')).toEqual([]);
    expect(bestFoodMatch('zzzznotafood')).toBeNull();
  });

  it('feeds known foods into the offline macro fallback', () => {
    expect(foodMacroFallback('Orange')).toMatchObject({ calories: 62, protein: 1.2, carbs: 15, fats: 0.2 });
    expect(foodMacroFallback('Greek yogurt')).toMatchObject({ calories: 100, protein: 17, carbs: 6, fats: 0.7 });
  });
});
