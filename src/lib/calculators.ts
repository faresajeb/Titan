import { ACTIVITY_LEVELS } from './constants';
import { bestFoodMatch } from './foodDatabase';
import type { MealLog } from '../types';

/** Mifflin-St Jeor BMR. Defaults when input missing: weight 70, height 175, age 25. */
export function bmr(gender: string, weightKg: number, heightCm: number, age: number): number {
  const w = weightKg || 70;
  const h = heightCm || 175;
  const a = age || 25;
  if (gender === 'female') return 10 * w + 6.25 * h - 5 * a - 161;
  return 10 * w + 6.25 * h - 5 * a + 5;
}

/** Total Daily Energy Expenditure. */
export function tdee(bmrValue: number, activityFactor: number): number {
  return Math.round(bmrValue * (activityFactor || 1.55));
}

/** Calorie targets for the three modes. */
export function calorieTargets(tdeeValue: number): { deficit: number; maintenance: number; surplus: number } {
  return {
    deficit: tdeeValue - 500,
    maintenance: tdeeValue,
    surplus: tdeeValue + 500,
  };
}

/** Round a nutrition value to at most two decimal places. */
export function roundMacroNumber(value: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Format a nutrition value with up to two decimals: 0.657 -> "0.66", 6 -> "6". */
export function formatMacroNumber(value: number): string {
  return String(roundMacroNumber(value));
}

/** Sum daily macro totals over logged meals. */
export function dailyMacroTotals(meals: MealLog[]): { calories: number; protein: number; carbs: number; fats: number } {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + (Number(m.calories) || 0),
      protein: acc.protein + (Number(m.protein) || 0),
      carbs: acc.carbs + (Number(m.carbs) || 0),
      fats: acc.fats + (Number(m.fats) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );
}

/** Count consecutive days (max 30) having at least one workout, breaking on first gap. */
export function computeStreak(workoutTimestamps: string[]): number {
  const set = new Set(
    workoutTimestamps
      .filter(Boolean)
      .map((ts) => localDateString(new Date(ts)))
      .filter((ds) => !Number.isNaN(new Date(ds).getTime())),
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 30; i++) {
    const ds = localDateString(cursor);
    if (set.has(ds)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function localDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Mon–Sun minutes trained this week, derived from real workout sessions. */
export function weeklySeries(
  sessions: { started_at?: string; finished_at?: string; duration_minutes?: number }[],
): { day: string; minutes: number }[] {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const dayKeys = DAY_LABELS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return localDateString(d);
  });

  const minutesByDay = new Map<string, number>();
  for (const s of sessions) {
    const ts = s.started_at || s.finished_at;
    if (!ts) continue;
    const key = localDateString(new Date(ts));
    if (dayKeys.includes(key)) {
      minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + (Number(s.duration_minutes) || 0));
    }
  }
  return DAY_LABELS.map((day, i) => ({ day, minutes: minutesByDay.get(dayKeys[i]) ?? 0 }));
}

export const activityFactorLabel = (factor: number): string =>
  ACTIVITY_LEVELS.find((a) => a.value === factor)?.label ?? 'Moderate';

/** Local heuristic food macro table (used when Gemini is unavailable). */
const FOOD_TABLE: { match: RegExp; calories: number; protein: number; carbs: number; fats: number }[] = [
  { match: /chicken|csirke/i, calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { match: /beef|marha|steak/i, calories: 250, protein: 26, carbs: 0, fats: 15 },
  { match: /salmon|lazac/i, calories: 208, protein: 20, carbs: 0, fats: 13 },
  { match: /egg|tojás|tojas/i, calories: 78, protein: 6, carbs: 0.6, fats: 5 },
  { match: /rice|rizs/i, calories: 205, protein: 4.3, carbs: 45, fats: 0.4 },
  { match: /bread|kenyér|kenyer/i, calories: 79, protein: 2.7, carbs: 15, fats: 1 },
  { match: /oat|zab/i, calories: 150, protein: 5, carbs: 27, fats: 3 },
  { match: /banana|banán|banan/i, calories: 105, protein: 1.3, carbs: 27, fats: 0.4 },
  { match: /apple|alma/i, calories: 95, protein: 0.5, carbs: 25, fats: 0.3 },
  { match: /milk|tej/i, calories: 103, protein: 8, carbs: 12, fats: 2.4 },
  { match: /cheese|sajt/i, calories: 113, protein: 7, carbs: 0.4, fats: 9 },
  { match: /yogurt|joghurt/i, calories: 100, protein: 10, carbs: 6, fats: 4 },
  { match: /pasta|tészta|teszta/i, calories: 220, protein: 8, carbs: 43, fats: 1.3 },
  { match: /potato|burgonya|krumpli/i, calories: 161, protein: 4.3, carbs: 37, fats: 0.2 },
  { match: /salad|saláta|salata/i, calories: 40, protein: 2, carbs: 6, fats: 1.5 },
  { match: /protein/i, calories: 120, protein: 24, carbs: 3, fats: 1.5 },
  { match: /pizza/i, calories: 285, protein: 12, carbs: 36, fats: 10 },
  { match: /burger/i, calories: 354, protein: 20, carbs: 29, fats: 17 },
  { match: /coffee|kávé|kave/i, calories: 5, protein: 0.3, carbs: 0, fats: 0 },
];

export function foodMacroFallback(
  foodName: string,
): { foodName: string; calories: number; protein: number; carbs: number; fats: number } {
  const name = (foodName || 'Food').trim();
  const known = bestFoodMatch(name);
  if (known) {
    return {
      foodName: name,
      calories: known.calories,
      protein: known.protein,
      carbs: known.carbs,
      fats: known.fats,
    };
  }
  for (const row of FOOD_TABLE) {
    if (row.match.test(name)) {
      return { foodName: name, calories: row.calories, protein: row.protein, carbs: row.carbs, fats: row.fats };
    }
  }
  return { foodName: name, calories: 250, protein: 10, carbs: 30, fats: 8 };
}
