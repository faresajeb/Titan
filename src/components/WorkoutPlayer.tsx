import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import ExerciseMedia from './ExerciseMedia';
import { loadLocalSessions, saveLocalSessions } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { ActiveWorkout, SessionLogEntry, WorkoutSession } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  active: ActiveWorkout;
  userId: string;
  isGuest: boolean;
  t: Translation;
  onExit: () => void;
  onFinish: () => void;
}

const fmt = (secs: number): string => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

export default function WorkoutPlayer({ active, userId, isGuest, t, onExit, onFinish }: Props) {
  const { plan, workoutId } = active;
  const startRef = useRef(new Date());
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);

  // Start empty so the user logs what they actually performed; target reps show as placeholder hints.
  const [logs, setLogs] = useState<SessionLogEntry[]>(() =>
    (plan.exercises ?? []).map((ex) => ({
      exercise: ex.name,
      sets: Array.from({ length: ex.sets || 1 }, () => ({ reps: '', weight: '' })),
    })),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const totalVolume = useMemo(
    () =>
      logs.reduce(
        (acc, entry) =>
          acc + entry.sets.reduce((s, set) => s + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0),
        0,
      ),
    [logs],
  );

  const updateSet = (exIdx: number, setIdx: number, key: 'reps' | 'weight', value: string) => {
    setLogs((prev) =>
      prev.map((entry, i) =>
        i !== exIdx
          ? entry
          : { ...entry, sets: entry.sets.map((s, j) => (j === setIdx ? { ...s, [key]: value } : s)) },
      ),
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    const finished = new Date();
    const session: WorkoutSession = {
      user_id: userId,
      workout_id: workoutId || undefined,
      title: plan.title,
      duration_minutes: Math.max(1, Math.round(elapsed / 60)),
      difficulty: plan.difficulty,
      started_at: startRef.current.toISOString(),
      finished_at: finished.toISOString(),
      logs,
    };
    try {
      if (isGuest) {
        saveLocalSessions(userId, [session, ...loadLocalSessions(userId)]);
      } else {
        const { error } = await supabase.from('workout_sessions').insert(session);
        if (error) throw error;
      }
    } catch {
      // Offline — session could not be persisted.
    }
    setSaving(false);
    onFinish();
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">{plan.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {plan.difficulty} · {plan.exercises?.length ?? 0} exercises
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-xl border border-line/60 bg-surface px-5 py-2 text-center">
            <div className="text-xs text-muted">Time</div>
            <div className="font-mono text-xl font-bold text-emerald-500">{fmt(elapsed)}</div>
          </div>
          <button
            onClick={onExit}
            className="rounded-lg border border-line p-2.5 text-muted hover:bg-elevated hover:text-ink"
            aria-label="Exit"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {logs.map((entry, exIdx) => {
          const targetReps = plan.exercises?.[exIdx]?.reps || '';
          return (
            <div
              key={exIdx}
              className="rounded-2xl border border-line/60 bg-surface p-4 transition-colors hover:border-line"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <ExerciseMedia name={entry.exercise} />
                <div className="min-w-0 flex-1">
                  <h3 className="mb-3 font-semibold text-ink">{entry.exercise}</h3>
                  <div className="space-y-2">
                    {entry.sets.map((set, setIdx) => (
                      <div key={setIdx} className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="w-14 text-xs text-subtle">Set {setIdx + 1}</span>
                        <label className="flex flex-1 items-center gap-2">
                          <span className="text-xs text-muted">Reps</span>
                          <input
                            className="w-20 rounded-lg border border-line bg-elevated px-3 py-1.5 text-sm text-ink placeholder:text-subtle/70 focus:border-emerald-500 focus:outline-none"
                            value={set.reps}
                            placeholder={targetReps}
                            inputMode="numeric"
                            aria-label={`Set ${setIdx + 1} reps for ${entry.exercise}`}
                            onChange={(e) => updateSet(exIdx, setIdx, 'reps', e.target.value)}
                          />
                        </label>
                        <label className="flex flex-1 items-center gap-2">
                          <span className="whitespace-nowrap text-xs text-muted">Weight</span>
                          <input
                            className="w-24 rounded-lg border border-line bg-elevated px-3 py-1.5 text-sm text-ink placeholder:text-subtle/70 focus:border-emerald-500 focus:outline-none"
                            value={set.weight}
                            placeholder="kg"
                            inputMode="decimal"
                            aria-label={`Set ${setIdx + 1} weight in kg for ${entry.exercise}`}
                            onChange={(e) => updateSet(exIdx, setIdx, 'weight', e.target.value)}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-line/60 bg-surface p-4">
        <div className="text-sm text-muted">
          Total volume: <span className="font-semibold text-ink">{Math.round(totalVolume)} kg</span>
        </div>
        <button
          onClick={handleFinish}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
        >
          <CheckCircle2 size={18} />
          Finish Workout
        </button>
      </div>
    </div>
  );
}
