import { useMemo, useState } from 'react';
import { Dumbbell, Plus, Save, Trash2 } from 'lucide-react';
import ExercisePicker from './ExercisePicker';
import { ExerciseThumb } from './ExerciseMedia';
import { supabase } from '../lib/supabase';
import { loadLocalWorkouts, saveLocalWorkouts } from '../lib/storage';
import { LEVELS } from '../lib/constants';
import type { Exercise, WorkoutPlan, WorkoutRecord } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  /** Present when editing an existing workout; omitted when creating a new one. */
  record?: WorkoutRecord;
  t: Translation;
  userId: string;
  isGuest: boolean;
  onSaved: () => void;
  onCancel: () => void;
  showToast: (msg: string) => void;
}

const inputClass =
  'rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ink placeholder:text-subtle focus:border-emerald-500 focus:outline-none';

const normalizeDifficulty = (value: string): string => {
  const trimmed = value.trim().toLowerCase();
  const match = LEVELS.find(
    (level) => level.value.toLowerCase() === trimmed || level.label.toLowerCase() === trimmed,
  );
  return match?.label ?? LEVELS[0].label;
};

const emptyPlan = (): WorkoutPlan => ({
  title: '',
  durationMinutes: 45,
  difficulty: LEVELS[0].label,
  exercises: [],
  warmup: [],
  cooldown: [],
  weeklySchedule: [],
});

export default function WorkoutEditor({ record, t, userId, isGuest, onSaved, onCancel, showToast }: Props) {
  const [plan, setPlan] = useState<WorkoutPlan>(() => {
    if (!record) return emptyPlan();
    const data = record.data ?? emptyPlan();
    return {
      ...data,
      title: data.title || record.title || '',
      durationMinutes: data.durationMinutes || record.duration_minutes || 45,
      difficulty: normalizeDifficulty(data.difficulty || record.difficulty || ''),
      exercises: (data.exercises ?? []).map((ex) => ({ ...ex, rest: ex.rest ?? '' })),
      warmup: data.warmup ?? [],
      cooldown: data.cooldown ?? [],
      weeklySchedule: data.weeklySchedule ?? [],
    };
  });
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const validation = useMemo(() => {
    if (!plan.title.trim()) return 'Give your workout a title.';
    if (plan.exercises.length === 0) return 'Add at least one exercise from the library.';
    if (plan.exercises.some((ex) => !ex.name.trim())) return 'Every exercise needs a name.';
    if (plan.exercises.some((ex) => !Number.isFinite(ex.sets) || ex.sets < 1)) return 'Sets must be at least 1.';
    if (!Number.isFinite(plan.durationMinutes) || plan.durationMinutes < 1) return 'Duration must be at least 1 minute.';
    return '';
  }, [plan]);

  const updateExercise = (idx: number, patch: Partial<Exercise>) => {
    setPlan((p) => ({
      ...p,
      exercises: p.exercises.map((ex, i) => (i === idx ? { ...ex, ...patch } : ex)),
    }));
  };

  const addExercise = (name: string) => {
    setPlan((p) => ({
      ...p,
      exercises: [...p.exercises, { name, sets: 3, reps: '10-12', rest: '60-90s' }],
    }));
  };

  const removeExercise = (idx: number) => {
    setPlan((p) => ({ ...p, exercises: p.exercises.filter((_, i) => i !== idx) }));
  };

  const handleSave = async () => {
    if (saving) return;
    if (validation) {
      setAttempted(true);
      return;
    }
    setSaving(true);
    const cleanPlan: WorkoutPlan = {
      ...plan,
      title: plan.title.trim(),
      durationMinutes: Math.round(plan.durationMinutes),
      exercises: plan.exercises.map((ex) => ({
        ...ex,
        name: ex.name.trim(),
        sets: Math.round(ex.sets),
        reps: ex.reps.trim(),
        rest: ex.rest?.trim() || undefined,
      })),
    };
    const row = {
      title: cleanPlan.title,
      duration_minutes: cleanPlan.durationMinutes,
      difficulty: cleanPlan.difficulty,
      data: cleanPlan,
    };
    try {
      if (record) {
        if (isGuest) {
          saveLocalWorkouts(
            userId,
            loadLocalWorkouts(userId).map((w) => (w.id === record.id ? { ...w, ...row } : w)),
          );
        } else {
          const { error } = await supabase.from('workouts').update(row).eq('id', record.id);
          if (error) throw error;
        }
      } else if (isGuest) {
        // Guests have no `profiles` row, so FK-linked backend inserts would fail.
        const newRecord: WorkoutRecord = {
          ...row,
          id:
            typeof crypto !== 'undefined' && 'randomUUID' in crypto
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
          user_id: userId,
          created_at: new Date().toISOString(),
        };
        saveLocalWorkouts(userId, [newRecord, ...loadLocalWorkouts(userId)]);
      } else {
        const { error } = await supabase.from('workouts').insert({ user_id: userId, ...row });
        if (error) throw error;
      }
    } catch {
      setSaving(false);
      showToast(t.workout.saveFailed);
      return;
    }
    setSaving(false);
    onSaved();
  };

  const isEditing = Boolean(record);

  return (
    <div className="space-y-5 rounded-2xl border border-line/60 bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink">{isEditing ? 'Edit Plan' : 'Create Workout'}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {isEditing
              ? 'Update the details and exercises for this workout.'
              : 'Name your session and build it from the exercise library.'}
          </p>
        </div>
        <span className="rounded-full border border-line/70 bg-elevated/60 px-3 py-1 text-xs font-medium text-muted">
          {plan.exercises.length} {plan.exercises.length === 1 ? 'exercise' : 'exercises'}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px_170px]">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">Workout title</span>
          <input
            className={`${inputClass} w-full`}
            value={plan.title}
            onChange={(e) => setPlan((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Push Day, Legs & Core"
            maxLength={80}
            aria-label="Workout title"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">Duration (min)</span>
          <input
            className={`${inputClass} w-full`}
            type="number"
            min={1}
            max={300}
            inputMode="numeric"
            value={plan.durationMinutes}
            onChange={(e) =>
              setPlan((p) => ({ ...p, durationMinutes: Math.max(0, Number(e.target.value) || 0) }))
            }
            onBlur={() =>
              setPlan((p) => ({ ...p, durationMinutes: Math.round(p.durationMinutes) }))
            }
            aria-label="Duration in minutes"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted">Difficulty</span>
          <select
            className={`${inputClass} w-full`}
            value={plan.difficulty}
            onChange={(e) => setPlan((p) => ({ ...p, difficulty: e.target.value }))}
            aria-label="Difficulty"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.label}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle">Exercises</div>

        {plan.exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line/70 bg-elevated/20 px-4 py-8 text-center">
            <Dumbbell size={20} className="text-subtle" />
            <p className="text-sm font-medium text-ink">No exercises yet</p>
            <p className="text-xs text-subtle">Pick movements from the library, grouped by muscle.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {plan.exercises.map((ex, i) => (
              <div
                key={i}
                className="rounded-xl border border-line/60 bg-elevated/30 p-3 transition-colors hover:border-line"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <ExerciseThumb name={ex.name} />
                  <div className="min-w-0 flex-1">
                    <input
                      className={`${inputClass} w-full font-medium`}
                      value={ex.name}
                      onChange={(e) => updateExercise(i, { name: e.target.value })}
                      placeholder="Exercise name"
                      aria-label={`Exercise ${i + 1} name`}
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <label className="flex items-center gap-2">
                        <span className="text-xs text-muted">Sets</span>
                        <input
                          className={`${inputClass} w-16`}
                          type="number"
                          min={1}
                          max={20}
                          value={ex.sets}
                          onChange={(e) =>
                            updateExercise(i, { sets: Math.max(0, Number(e.target.value) || 0) })
                          }
                          aria-label={`${ex.name || 'Exercise'} sets`}
                        />
                      </label>
                      <label className="flex items-center gap-2">
                        <span className="text-xs text-muted">Reps</span>
                        <input
                          className={`${inputClass} w-24`}
                          value={ex.reps}
                          onChange={(e) => updateExercise(i, { reps: e.target.value })}
                          placeholder="10-12"
                          aria-label={`${ex.name || 'Exercise'} reps`}
                        />
                      </label>
                      <label className="flex items-center gap-2">
                        <span className="text-xs text-muted">Rest</span>
                        <input
                          className={`${inputClass} w-24`}
                          value={ex.rest ?? ''}
                          onChange={(e) => updateExercise(i, { rest: e.target.value })}
                          placeholder="60-90s"
                          aria-label={`${ex.name || 'Exercise'} rest`}
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(i)}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-elevated hover:text-rose-500 focus:outline-none focus-visible:text-rose-500"
                    aria-label={`Remove ${ex.name || 'exercise'}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-sm font-medium text-emerald-600 transition-colors hover:border-emerald-500/60 hover:bg-emerald-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:text-emerald-400"
        >
          <Plus size={16} /> Add Exercise
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
        <div className="min-w-0 flex-1">
          {attempted && validation && (
            <p className="text-xs text-amber-600 dark:text-amber-400" role="alert">
              {validation}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
          >
            <Save size={16} /> {isEditing ? t.profile.save : 'Save Workout'}
          </button>
        </div>
      </div>

      {pickerOpen && (
        <ExercisePicker
          existingNames={plan.exercises.map((ex) => ex.name)}
          onAdd={addExercise}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
