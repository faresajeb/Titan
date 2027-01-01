import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { ACTIVITY_LEVELS, MEAL_TYPES } from '../lib/constants';
import {
  bmr,
  calorieTargets,
  dailyMacroTotals,
  formatMacroNumber,
  roundMacroNumber,
  tdee,
} from '../lib/calculators';
import { searchFoods, type FoodItem } from '../lib/foodDatabase';
import { analyzeFood } from '../lib/ai';
import { loadDailyLog, saveDailyLog } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { MealLog, Profile } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: Profile;
  userId: string;
  isGuest: boolean;
  t: Translation;
  showToast: (msg: string) => void;
}

type Target = 'deficit' | 'maintenance' | 'surplus';

export default function Nutrition({ profile, userId, isGuest, t, showToast }: Props) {
  const [age, setAge] = useState(String(profile.age || 25));
  const [weight, setWeight] = useState(profile.weight || '70');
  const [height, setHeight] = useState(profile.height || '175');
  const [activity, setActivity] = useState(1.55);
  const [target, setTarget] = useState<Target>('maintenance');

  const [mealType, setMealType] = useState(MEAL_TYPES[0].value);
  const [food, setFood] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [highlighted, setHighlighted] = useState(-1);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const suggestions = useMemo(() => searchFoods(food.trim(), 10), [food]);
  const bestMatch = suggestions[0] ?? null;

  const cacheKey = userId || (profile.isGuest ? 'guest' : userId) || 'guest';

  // Load meals (local cache first, then backend).
  useEffect(() => {
    setMeals(loadDailyLog(cacheKey));
    if (!userId || isGuest) return;
    let active = true;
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
        if (active && data && data.length) setMeals(data as MealLog[]);
      } catch {
        // Offline — local cache stands.
      }
    })();
    return () => {
      active = false;
    };
  }, [cacheKey, userId, isGuest]);

  const bmrValue = useMemo(
    () => bmr(profile.gender, Number(weight), Number(height), Number(age)),
    [profile.gender, weight, height, age],
  );
  const tdeeValue = useMemo(() => tdee(bmrValue, activity), [bmrValue, activity]);
  const targets = useMemo(() => calorieTargets(tdeeValue), [tdeeValue]);
  const totals = useMemo(() => dailyMacroTotals(meals), [meals]);

  const inputClass =
    'w-full rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:outline-none';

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
        calories: roundMacroNumber(macros.calories),
        protein: roundMacroNumber(macros.protein),
        carbs: roundMacroNumber(macros.carbs),
        fats: roundMacroNumber(macros.fats),
        meal_type: mealType,
        created_at: new Date().toISOString(),
      };
      const next = [...meals, meal];
      persistLocally(next);
      setFood('');
      setSuggestionsOpen(false);
      setHighlighted(-1);
      if (userId && !isGuest) {
        try {
          const { data: saved } = await supabase
            .from('nutrition_logs')
            .insert({
              user_id: userId,
              food_name: meal.food_name,
              calories: meal.calories,
              protein: meal.protein,
              carbs: meal.carbs,
              fats: meal.fats,
            })
            .select('id, created_at')
            .single();
          if (saved) {
            const row = saved as { id?: string | number; created_at?: string };
            const synced: MealLog = {
              ...meal,
              id: row.id !== undefined && row.id !== null ? String(row.id) : meal.id,
              created_at: row.created_at || meal.created_at,
            };
            persistLocally(next.map((m) => (m.id === meal.id ? synced : m)));
          }
        } catch {
          // Offline — kept in cache.
        }
      }
      showToast(`${macros.foodName}: ${formatMacroNumber(meal.calories)} kcal`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRemoveMeal = async (meal: MealLog) => {
    const next = meals.filter((m) => m.id !== meal.id);
    persistLocally(next);
    showToast(`${t.nutrition.removed}: ${meal.food_name}`);
    if (userId && !isGuest) {
      try {
        await supabase
          .from('nutrition_logs')
          .delete()
          .eq('id', meal.id)
          .eq('user_id', userId);
      } catch {
        // Offline — local removal still applies.
      }
    }
  };

  const selectFood = (item: FoodItem) => {
    setFood(item.name);
    setSuggestionsOpen(false);
    setHighlighted(-1);
  };

  const handleFoodChange = (value: string) => {
    setFood(value);
    setHighlighted(-1);
    setSuggestionsOpen(value.trim().length > 0);
  };

  const handleFoodKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!suggestions.length) return;
      setSuggestionsOpen(true);
      setHighlighted((index) => (index + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!suggestions.length) return;
      setSuggestionsOpen(true);
      setHighlighted((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (e.key === 'Escape') {
      setSuggestionsOpen(false);
      setHighlighted(-1);
    } else if (e.key === 'Enter') {
      if (suggestionsOpen && highlighted >= 0 && suggestions[highlighted]) {
        e.preventDefault();
        selectFood(suggestions[highlighted]);
      } else {
        void handleLogMeal();
      }
    }
  };

  const grouped = MEAL_TYPES.map((mt) => ({
    ...mt,
    items: meals.filter((m) => (m.meal_type || 'snack') === mt.value),
  }));

  const targetValue = targets[target];

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-ink">{t.nutrition.title}</h1>

      <div className="rounded-2xl border border-line/60 bg-surface p-5">
        <h2 className="mb-4 text-sm font-semibold text-muted">{t.nutrition.calculator}</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-muted">{t.nutrition.age}</label>
            <input className={inputClass} type="number" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">{t.nutrition.weight}</label>
            <input className={inputClass} type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">{t.nutrition.height}</label>
            <input className={inputClass} type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">{t.nutrition.activity}</label>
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
                  : 'border-line/60 bg-elevated/60 hover:bg-elevated'
              }`}
            >
              <div className="text-xs capitalize text-muted">{t.nutrition[mode]}</div>
              <div className="mt-1 text-lg font-bold text-ink">{targets[mode]}</div>
              <div className="text-[10px] text-subtle">kcal</div>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-subtle">
          {t.nutrition.tdee}: {tdeeValue} kcal
        </p>
      </div>

      <div className="rounded-2xl border border-line/60 bg-surface p-5">
        <h2 className="mb-4 text-sm font-semibold text-muted">{t.nutrition.logMeal}</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className={`${inputClass} sm:w-40`} value={mealType} onChange={(e) => setMealType(e.target.value)}>
            {MEAL_TYPES.map((m) => (
              <option key={m.value} value={m.value}>
                {t.nutrition[m.value as keyof Translation['nutrition']] ?? m.label}
              </option>
            ))}
          </select>
          <div className="relative min-w-0 flex-1">
            <input
              className={inputClass}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={suggestionsOpen && suggestions.length > 0}
              aria-controls="food-suggestions"
              aria-activedescendant={highlighted >= 0 ? `food-suggestion-${highlighted}` : undefined}
              autoComplete="off"
              placeholder={t.nutrition.foodName}
              value={food}
              onChange={(e) => handleFoodChange(e.target.value)}
              onFocus={() => food.trim() && setSuggestionsOpen(true)}
              onBlur={() => {
                setSuggestionsOpen(false);
                setHighlighted(-1);
              }}
              onKeyDown={handleFoodKeyDown}
            />
            {suggestionsOpen && suggestions.length > 0 && (
              <ul
                id="food-suggestions"
                role="listbox"
                aria-label={t.nutrition.suggestions}
                className="absolute left-0 right-0 top-full z-30 mt-1 max-h-96 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-2xl shadow-black/30"
              >
                {suggestions.map((item, index) => (
                  <li key={item.name} role="presentation">
                    <button
                      id={`food-suggestion-${index}`}
                      type="button"
                      role="option"
                      aria-selected={index === highlighted}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlighted(index)}
                      onClick={() => selectFood(item)}
                      className={`flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        index === highlighted ? 'bg-emerald-500/10' : 'hover:bg-elevated/60'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">{item.name}</span>
                        <span className="block text-[11px] text-subtle">{item.serving}</span>
                      </span>
                      <span className="shrink-0 text-right text-xs text-muted">
                        <span className="block font-semibold text-emerald-500">
                          {formatMacroNumber(item.calories)} kcal
                        </span>
                        <span className="block text-[11px] text-subtle">
                          P: {formatMacroNumber(item.protein)}g C: {formatMacroNumber(item.carbs)}g F:{' '}
                          {formatMacroNumber(item.fats)}g
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            onClick={handleLogMeal}
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
            {t.nutrition.analyze}
          </button>
        </div>
        {food.trim() && bestMatch && (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2 text-xs text-muted">
            <Sparkles size={14} className="shrink-0 text-emerald-500" />
            <span className="font-medium text-ink">{t.nutrition.estimated}:</span>
            <span className="text-ink">{bestMatch.name}</span>
            <span>
              {formatMacroNumber(bestMatch.calories)} kcal · P: {formatMacroNumber(bestMatch.protein)}g C:{' '}
              {formatMacroNumber(bestMatch.carbs)}g F: {formatMacroNumber(bestMatch.fats)}g
            </span>
            <span className="text-subtle">
              ({bestMatch.serving} {t.nutrition.perServing})
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {grouped.map((g) => (
            <div key={g.value} className="rounded-2xl border border-line/60 bg-surface p-4">
              <h3 className="mb-2 text-sm font-semibold text-muted">{g.label}</h3>
              {g.items.length === 0 ? (
                <p className="py-2 text-xs text-subtle">{t.nutrition.noMeals}</p>
              ) : (
                <ul className="divide-y divide-line/60">
                  {g.items.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 py-2 text-sm">
                      <span className="min-w-0 flex-1 text-ink">{m.food_name}</span>
                      <span className="shrink-0 text-right text-xs text-muted sm:text-sm">
                        {formatMacroNumber(m.calories)} kcal · P: {formatMacroNumber(m.protein)}g C:{' '}
                        {formatMacroNumber(m.carbs)}g F: {formatMacroNumber(m.fats)}g
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleRemoveMeal(m)}
                        aria-label={`Remove ${m.food_name}`}
                        title={`Remove ${m.food_name}`}
                        className="shrink-0 rounded-md p-1.5 text-subtle transition-colors hover:bg-rose-500/10 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-2xl border border-line/60 bg-surface p-5">
            <h3 className="text-sm font-semibold text-muted">{t.nutrition.todayTotal}</h3>
            <div className="mt-3 text-3xl font-bold text-emerald-500">
              {formatMacroNumber(totals.calories)}
            </div>
            <div className="text-xs text-subtle">
              / {formatMacroNumber(targetValue)} kcal
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <Row label={t.nutrition.protein} value={`${formatMacroNumber(totals.protein)} g`} />
              <Row label={t.nutrition.carbs} value={`${formatMacroNumber(totals.carbs)} g`} />
              <Row label={t.nutrition.fats} value={`${formatMacroNumber(totals.fats)} g`} />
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
      <span className="text-muted">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
