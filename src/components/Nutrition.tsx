import { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { ACTIVITY_LEVELS, MEAL_TYPES } from '../lib/constants';
import { bmr, calorieTargets, dailyMacroTotals, tdee } from '../lib/calculators';
import { analyzeFood } from '../lib/ai';
import { loadDailyLog, saveDailyLog } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { MealLog, Profile } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: Profile;
  userId: string;
  t: Translation;
  showToast: (msg: string) => void;
}

type Target = 'deficit' | 'maintenance' | 'surplus';

const FOOD_SUGGESTIONS = [
  'Chicken breast', 'Salmon', 'Eggs', 'Oatmeal', 'Brown rice', 'Pasta',
  'Greek yogurt', 'Banana', 'Apple', 'Milk', 'Cheese', 'Steak',
  'Protein shake', 'Salad', 'Pizza', 'Burger',
];

export default function Nutrition({ profile, userId, t, showToast }: Props) {
  const [age, setAge] = useState(String(profile.age || 25));
  const [weight, setWeight] = useState(profile.weight || '70');
  const [height, setHeight] = useState(profile.height || '175');
  const [activity, setActivity] = useState(1.55);
  const [target, setTarget] = useState<Target>('maintenance');

  const [mealType, setMealType] = useState(MEAL_TYPES[0].value);
  const [food, setFood] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [meals, setMeals] = useState<MealLog[]>([]);

  const cacheKey = userId || (profile.isGuest ? 'guest' : userId) || 'guest';

  // Load meals (local cache first, then backend merge).
  useEffect(() => {
    setMeals(loadDailyLog(cacheKey));
    if (!userId) return;
    (async () => {
      try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const { data } = await supabase
          .from('nutrition_logs')
          .select('*')
          .eq('user_id', userId)
          .gte('created_at', startOfDay.toISOString())
          .order('created_at', { ascending: true });
        if (data && data.length) setMeals(data as MealLog[]);
      } catch {
        // Offline — local cache stands.
      }
    })();
  }, [cacheKey, userId]);

  const bmrValue = useMemo(
    () => bmr(profile.gender, Number(weight), Number(height), Number(age)),
    [profile.gender, weight, height, age],
  );
  const tdeeValue = useMemo(() => tdee(bmrValue, activity), [bmrValue, activity]);
  const targets = useMemo(() => calorieTargets(tdeeValue), [tdeeValue]);
  const totals = useMemo(() => dailyMacroTotals(meals), [meals]);

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none';

  const persistLocally = (next: MealLog[]) => {
    setMeals(next);
    saveDailyLog(cacheKey, next);
  };

  const handleLogMeal = async () => {
    if (!food.trim()) return;
    setAnalyzing(true);
    try {
      const macros = await analyzeFood(food.trim());
      const meal: MealLog = {
        id: `${Date.now()}`,
        user_id: userId,
        food_name: macros.foodName,
        calories: macros.calories,
        protein: macros.protein,
        carbs: macros.carbs,
        fats: macros.fats,
        meal_type: mealType,
        created_at: new Date().toISOString(),
      };
      const next = [...meals, meal];
      persistLocally(next);
      setFood('');
      if (userId) {
        try {
          await supabase.from('nutrition_logs').insert({
            user_id: userId,
            food_name: meal.food_name,
            calories: meal.calories,
            protein: meal.protein,
            carbs: meal.carbs,
            fats: meal.fats,
          });
        } catch {
          // Offline — kept in cache.
        }
      }
      showToast(`${macros.foodName}: ${macros.calories} kcal`);
    } finally {
      setAnalyzing(false);
    }
  };

  const grouped = MEAL_TYPES.map((mt) => ({
    ...mt,
    items: meals.filter((m) => (m.meal_type || 'snack') === mt.value),
  }));

  const targetValue = targets[target];

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold">{t.nutrition.title}</h1>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-300">{t.nutrition.calculator}</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">{t.nutrition.age}</label>
            <input className={inputClass} type="number" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">{t.nutrition.weight}</label>
            <input className={inputClass} type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">{t.nutrition.height}</label>
            <input className={inputClass} type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">{t.nutrition.activity}</label>
            <select className={inputClass} value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
              {ACTIVITY_LEVELS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {(['deficit', 'maintenance', 'surplus'] as Target[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setTarget(mode)}
              className={`rounded-xl border p-3 text-center transition-colors ${
                target === mode
                  ? 'border-emerald-500 bg-emerald-600/20'
                  : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800'
              }`}
            >
              <div className="text-xs capitalize text-slate-400">{t.nutrition[mode]}</div>
              <div className="mt-1 text-lg font-bold text-white">{targets[mode]}</div>
              <div className="text-[10px] text-slate-500">kcal</div>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {t.nutrition.tdee}: {tdeeValue} kcal
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-300">{t.nutrition.logMeal}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className={`${inputClass} sm:w-40`} value={mealType} onChange={(e) => setMealType(e.target.value)}>
            {MEAL_TYPES.map((m) => (
              <option key={m.value} value={m.value}>
                {t.nutrition[m.value as keyof Translation['nutrition']] ?? m.label}
              </option>
            ))}
          </select>
          <input
            className={inputClass}
            list="food-suggestions"
            placeholder={t.nutrition.foodName}
            value={food}
            onChange={(e) => setFood(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void handleLogMeal()}
          />
          <datalist id="food-suggestions">
            {FOOD_SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <button
            onClick={handleLogMeal}
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
            {t.nutrition.analyze}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {grouped.map((g) => (
            <div key={g.value} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-300">{g.label}</h3>
              {g.items.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">{t.nutrition.noMeals}</p>
              ) : (
                <ul className="divide-y divide-slate-800">
                  {g.items.map((m) => (
                    <li key={m.id} className="flex items-center justify-between py-2 text-sm">
                      <span className="text-white">{m.food_name}</span>
                      <span className="text-slate-400">
                        {m.calories} kcal · P{m.protein} C{m.carbs} F{m.fats}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="text-sm font-semibold text-slate-300">{t.nutrition.todayTotal}</h3>
            <div className="mt-3 text-3xl font-bold text-emerald-400">{totals.calories}</div>
            <div className="text-xs text-slate-500">
              / {targetValue} kcal
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <Row label={t.nutrition.protein} value={`${totals.protein} g`} />
              <Row label={t.nutrition.carbs} value={`${totals.carbs} g`} />
              <Row label={t.nutrition.fats} value={`${totals.fats} g`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
