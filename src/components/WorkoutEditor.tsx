import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { loadLocalWorkouts, saveLocalWorkouts } from '../lib/storage';
import { LEVELS } from '../lib/constants';
import type { Exercise, WorkoutPlan, WorkoutRecord } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  record: WorkoutRecord;
  t: Translation;
  userId: string;
  isGuest: boolean;
  onSaved: () => void;
  onCancel: () => void;
}

export default function WorkoutEditor({ record, t, userId, isGuest, onSaved, onCancel }: Props) {
  const [plan, setPlan] = useState<WorkoutPlan>(record.data);
  const [saving, setSaving] = useState(false);

  const inputClass =
    'w-full rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:outline-none';

  const updateExercise = (idx: number, patch: Partial<Exercise>) => {
    setPlan((p) => ({
      ...p,
      exercises: p.exercises.map((ex, i) => (i === idx ? { ...ex, ...patch } : ex)),
    }));
  };

  const addExercise = () => {
    setPlan((p) => ({ ...p, exercises: [...p.exercises, { name: 'New Exercise', sets: 3, reps: '10' }] }));
  };

  const removeExercise = (idx: number) => {
    setPlan((p) => ({ ...p, exercises: p.exercises.filter((_, i) => i !== idx) }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const patch = {
        title: plan.title,
        duration_minutes: plan.durationMinutes,
        difficulty: plan.difficulty,
        data: plan,
      };
      if (isGuest) {
        saveLocalWorkouts(
          userId,
          loadLocalWorkouts(userId).map((w) => (w.id === record.id ? { ...w, ...patch } : w)),
        );
      } else {
        const { error } = await supabase.from('workouts').update(patch).eq('id', record.id);
        if (error) throw error;
      }
    } catch {
      // Offline — no persistence.
    }
    setSaving(false);
    onSaved();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-line/60 bg-surface p-5">
      <h3 className="font-semibold text-ink">Edit Plan</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          className={inputClass}
          value={plan.title}
          onChange={(e) => setPlan((p) => ({ ...p, title: e.target.value }))}
          placeholder="Title"
        />
        <input
          className={inputClass}
          type="number"
          value={plan.durationMinutes}
          onChange={(e) => setPlan((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
        />
        <select
          className={inputClass}
          value={plan.difficulty}
          onChange={(e) => setPlan((p) => ({ ...p, difficulty: e.target.value }))}
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.label}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {plan.exercises.map((ex, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={inputClass}
              value={ex.name}
              onChange={(e) => updateExercise(i, { name: e.target.value })}
            />
            <input
              className={`${inputClass} w-20`}
              type="number"
              value={ex.sets}
              onChange={(e) => updateExercise(i, { sets: Number(e.target.value) })}
            />
            <input
              className={`${inputClass} w-24`}
              value={ex.reps}
              onChange={(e) => updateExercise(i, { reps: e.target.value })}
            />
            <button
              onClick={() => removeExercise(i)}
              className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-rose-500"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <button
          onClick={addExercise}
          className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-ink"
        >
          <Plus size={16} /> Add exercise
        </button>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:bg-elevated hover:text-ink"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
        >
          <Save size={16} /> {t.profile.save}
        </button>
      </div>
    </div>
  );
}
