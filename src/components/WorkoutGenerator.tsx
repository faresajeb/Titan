import { useEffect, useMemo, useState } from 'react';
import { Clock, Dumbbell, Loader2, Play, Save, Sparkles, TrendingUp } from 'lucide-react';
import {
  DEFAULT_SESSION_FOCUS,
  DURATION_PRESETS,
  DURATION_STEP,
  EQUIPMENT,
  FREQUENCIES,
  GOALS,
  LEVELS,
  MAX_DURATION,
  MIN_DURATION,
  focusesForGoal,
  isSingleSession,
  splitHint,
  splitsForGoal,
  type LangCode,
  type Option,
} from '../lib/constants';
import { generateWorkout } from '../lib/ai';
import { loadLocalWorkouts, saveLocalWorkouts } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { Profile, WorkoutPlan, WorkoutRecord } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: Profile;
  lang: LangCode;
  userId: string;
  isGuest: boolean;
  t: Translation;
  onSaved: () => void;
  onStart: (plan: WorkoutPlan, workoutId: string) => void;
  showToast: (msg: string) => void;
}

const DEFAULT_GOAL = GOALS[0].value;

export default function WorkoutGenerator({
  profile,
  lang,
  userId,
  isGuest,
  t,
  onSaved,
  onStart,
  showToast,
}: Props) {
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [split, setSplit] = useState(() => splitsForGoal(DEFAULT_GOAL)[0].value);
  const [focus, setFocus] = useState(DEFAULT_SESSION_FOCUS);
  const [experience, setExperience] = useState(profile.level || LEVELS[0].value);
  const [frequency, setFrequency] = useState(FREQUENCIES[3].value); // 4 days/week
  const [duration, setDuration] = useState('45');
  const [equipment, setEquipment] = useState(EQUIPMENT[0].value);
  const [injuries, setInjuries] = useState('');

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string>('');

  const splitOptions = useMemo(() => splitsForGoal(goal), [goal]);
  const focusOptions = useMemo(() => focusesForGoal(goal), [goal]);
  const showFocus = focusOptions.length > 0;
  const singleSession = showFocus && isSingleSession(focus);

  // Keep selections context-aware and prevent stale invalid combinations.
  useEffect(() => {
    const validSplits = splitOptions.map((o) => o.value);
    setSplit((prev) => (validSplits.includes(prev) ? prev : (validSplits[0] ?? 'full_body')));
  }, [splitOptions]);

  useEffect(() => {
    if (!focusOptions.length) setFocus(DEFAULT_SESSION_FOCUS);
  }, [focusOptions]);

  const frequencyDays = Number(frequency) || 0;
  const activeSplit = splitOptions.some((o) => o.value === split) ? split : (splitOptions[0]?.value ?? 'full_body');
  const hint = singleSession ? null : splitHint(activeSplit, frequencyDays);

  const durationNum = Number(duration);
  const durationValid =
    duration.trim() !== '' &&
    Number.isFinite(durationNum) &&
    Number.isInteger(durationNum) &&
    durationNum >= MIN_DURATION &&
    durationNum <= MAX_DURATION &&
    durationNum % DURATION_STEP === 0;
  const durationError = duration.trim() === ''
    ? 'Enter a session duration.'
    : !Number.isFinite(durationNum) || !Number.isInteger(durationNum) || durationNum < MIN_DURATION || durationNum > MAX_DURATION
      ? `Duration must be between ${MIN_DURATION} and ${MAX_DURATION} minutes.`
      : durationNum % DURATION_STEP !== 0
        ? `Use ${DURATION_STEP}-minute steps (for example 30, 45, 60).`
        : '';

  const inputClass =
    'w-full rounded-lg border border-line bg-elevated px-4 py-2.5 text-ink focus:border-emerald-500 focus:outline-none';

  const field = (label: string, options: Option[], value: string, onChange: (v: string) => void, className = '') => (
    <div className={className}>
      <label className="mb-1.5 block text-sm text-muted">{label}</label>
      <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );

  const handleGenerate = async () => {
    if (!durationValid || loading) return;
    // Resolve against the current goal at submit time so rapid goal switches never leak stale values.
    const safeSplit = splitsForGoal(goal).some((o) => o.value === split) ? split : (splitsForGoal(goal)[0]?.value ?? 'full_body');
    setLoading(true);
    setSavedId('');
    try {
      const result = await generateWorkout({
        goal,
        split: safeSplit,
        experience,
        frequency,
        duration: String(durationNum),
        equipment,
        language: lang,
        injuries: injuries.trim() || undefined,
        sessionFocus: showFocus ? focus : DEFAULT_SESSION_FOCUS,
      });
      setPlan(result);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      const row = {
        title: plan.title,
        duration_minutes: plan.durationMinutes,
        difficulty: plan.difficulty,
        data: plan,
      };
      let id = '';
      if (isGuest) {
        // Guests have no `profiles` row, so FK-linked backend inserts would fail.
        const record: WorkoutRecord = {
          ...row,
          id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
          user_id: userId,
          created_at: new Date().toISOString(),
        };
        saveLocalWorkouts(userId, [record, ...loadLocalWorkouts(userId)]);
        id = record.id;
      } else {
        const { data, error } = await supabase
          .from('workouts')
          .insert({ user_id: userId, ...row })
          .select()
          .single();
        if (error) throw error;
        id = data?.id ?? '';
      }
      setSavedId(id);
      onSaved();
      showToast(t.workout.saved);
    } catch {
      showToast(t.workout.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t.workout.title}</h1>
        <p className="mt-1 text-sm text-muted">{t.workout.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-line/60 bg-surface p-5">
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 sm:items-start">
          {field(t.workout.primaryGoal, GOALS, goal, setGoal, 'sm:col-span-2')}
          <div>
            {field(t.workout.weeklySplit, splitOptions, activeSplit, setSplit)}
            {hint && <p className="mt-1.5 text-xs leading-5 text-amber-600 dark:text-amber-400">{hint}</p>}
          </div>
          {showFocus
            ? field(t.workout.sessionFocus, focusOptions, focus, setFocus)
            : <div className="hidden sm:block" aria-hidden="true" />}
          {field(t.workout.experience, LEVELS, experience, setExperience)}
          {field(t.workout.frequency, FREQUENCIES, frequency, setFrequency)}
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm text-muted">{t.workout.duration}</label>
            <input
              className={`${inputClass} ${durationError ? 'border-amber-500/70 focus:border-amber-500' : ''}`}
              type="number"
              min={MIN_DURATION}
              max={MAX_DURATION}
              step={DURATION_STEP}
              inputMode="numeric"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              aria-invalid={Boolean(durationError)}
              aria-describedby={durationError ? 'duration-error' : undefined}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {DURATION_PRESETS.map((mins) => {
                const selected = Number(duration) === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(String(mins))}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-line/70 bg-elevated text-muted hover:text-ink'
                    }`}
                    aria-pressed={selected}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>
            {durationError && (
              <p id="duration-error" className="mt-1.5 text-xs leading-5 text-amber-600 dark:text-amber-400">{durationError}</p>
            )}
          </div>
          {field(t.workout.equipment, EQUIPMENT, equipment, setEquipment)}
          <div>
            <label className="mb-1.5 block text-sm text-muted">{t.workout.injuries}</label>
            <input
              className={inputClass}
              type="text"
              value={injuries}
              onChange={(e) => setInjuries(e.target.value)}
              placeholder={t.workout.injuriesPlaceholder}
              maxLength={160}
            />
            <p className="mt-1.5 text-xs leading-5 text-subtle">Helps the AI avoid movements that don’t fit you.</p>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !durationValid}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {loading ? t.workout.generating : t.workout.generate}
        </button>
      </div>

      {plan && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/60 pb-5">
            <div>
              <h2 className="text-2xl font-bold text-ink">{plan.title}</h2>
              <div className="mt-1.5 flex items-center gap-4 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} /> {plan.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5 capitalize">
                  <TrendingUp size={15} /> {plan.difficulty}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
              >
                <Save size={16} /> {t.workout.savePlan}
              </button>
              <button
                onClick={() => onStart(plan, savedId)}
                className="inline-flex items-center gap-2 rounded-lg bg-elevated px-5 py-2.5 text-sm font-semibold text-ink hover:bg-line/40"
              >
                <Play size={16} /> {t.workout.startWorkout}
              </button>
              <button
                onClick={() => setPlan(null)}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted hover:text-ink"
              >
                {t.workout.close}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line/60 bg-surface p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                {t.workout.warmup}
              </div>
              <p className="mt-2 text-sm text-muted">{plan.warmup?.join(', ')}</p>
            </div>
            <div className="rounded-xl border border-line/60 bg-surface p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-500">
                {t.workout.cooldown}
              </div>
              <p className="mt-2 text-sm text-muted">{plan.cooldown?.join(', ')}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-ink">
              <Dumbbell size={20} className="text-emerald-500" /> {t.workout.routine}
            </h3>
            <div className="space-y-3">
              {plan.exercises?.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-xl border border-line/60 bg-surface p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-elevated text-sm font-semibold text-ink">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-ink">{ex.name}</div>
                    <div className="mt-1 flex items-center gap-3 text-sm">
                      <span className="text-emerald-500">
                        {ex.sets} {t.workout.sets}
                      </span>
                      <span className="text-subtle">•</span>
                      <span className="text-emerald-500">
                        {ex.reps} {t.workout.reps}
                      </span>
                    </div>
                    {ex.notes && <p className="mt-1 text-sm italic text-subtle">{ex.notes}</p>}
                  </div>
                  {ex.rest && (
                    <span className="shrink-0 rounded-lg bg-elevated px-3 py-1.5 text-xs text-muted">
                      {ex.rest}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {plan.weeklySchedule && plan.weeklySchedule.length > 0 && (
            <div>
              <h3 className="mb-2 text-lg font-bold text-ink">{t.workout.weeklySchedule}</h3>
              <div className="flex flex-wrap gap-2">
                {plan.weeklySchedule.map((d, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-line/60 bg-elevated px-3 py-1.5 text-xs text-muted"
                  >
                    <span className="font-semibold text-ink">{d.day}</span> · {d.focus}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
