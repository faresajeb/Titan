import { describe, expect, it } from 'vitest';
import { dailyMacroTotals, formatMacroNumber, roundMacroNumber } from './calculators';
import type { MealLog } from '../types';

describe('formatMacroNumber', () => {
  it('rounds to at most two decimal places without trailing zeros', () => {
    expect(formatMacroNumber(0.657)).toBe('0.66');
    expect(formatMacroNumber(0.6)).toBe('0.6');
    expect(formatMacroNumber(6)).toBe('6');
    expect(formatMacroNumber(5.004)).toBe('5');
    expect(formatMacroNumber(1.005)).toBe('1.01');
    expect(formatMacroNumber(Number.NaN)).toBe('0');
  });

  it('rounds stored values and keeps sums clean for display', () => {
    const meal: MealLog = {
      id: '1',
      food_name: 'Test meal',
      calories: roundMacroNumber(78.004),
      protein: roundMacroNumber(0.657),
      carbs: 0.6,
      fats: 5,
      created_at: new Date().toISOString(),
    };
    expect(meal).toMatchObject({ calories: 78, protein: 0.66 });
    const totals = dailyMacroTotals([meal]);
    expect(formatMacroNumber(totals.protein)).toBe('0.66');
    expect(formatMacroNumber(totals.carbs)).toBe('0.6');
    expect(formatMacroNumber(totals.fats)).toBe('5');
  });
});
