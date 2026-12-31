import { useState } from 'react';
import { BarChart3, Pencil, Play, Plus } from 'lucide-react';
import WorkoutEditor from './WorkoutEditor';
import SessionLogs from './SessionLogs';
import { loadLocalSessions } from '../lib/storage';
import { supabase } from '../lib/supabase';
import type { WorkoutRecord, WorkoutSession } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  workouts: WorkoutRecord[];
  t: Translation;
  userId: string;
  isGuest: boolean;
  onStart: (record: WorkoutRecord) => void;
  onReload: () => void;
  showToast: (msg: string) => void;
}

export default function Workouts({ workouts, t, userId, isGuest, onStart, onReload, showToast }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [logs, setLogs] = useState<{ title: string; sessions: WorkoutSession[] } | null>(null);

  const viewLogs = async (record: WorkoutRecord) => {
    if (isGuest) {
      setLogs({ title: record.title, sessions: loadLocalSessions(userId).filter((s) => s.workout_id === record.id) });
      return;
    }
    try {
      const { data } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('workout_id', record.id)
        .order('started_at', { ascending: false });
      setLogs({ title: record.title, sessions: (data as WorkoutSession[]) ?? [] });
    } catch {
      setLogs({ title: record.title, sessions: [] });
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">{t.nav.workouts}</h1>
        {!creating && (
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditingId(null);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          >
            <Plus size={16} /> Create Workout
          </button>
        )}
      </div>

      {creating && (
        <WorkoutEditor
          t={t}
          isGuest={isGuest}
          userId={userId}
          showToast={showToast}
          onSaved={() => {
            setCreating(false);
            onReload();
            showToast(t.workout.saved);
          }}
          onCancel={() => setCreating(false)}
        />
      )}

      {logs && (
        <SessionLogs sessions={logs.sessions} title={logs.title} t={t} onClose={() => setLogs(null)} />
      )}

      {workouts.length === 0 ? (
        !creating && (
          <p className="rounded-2xl border border-line/60 bg-surface p-10 text-center text-sm text-subtle">
            {t.dashboard.noWorkouts}
          </p>
        )
      ) : (
        <div className="space-y-3">
          {workouts.map((w) => (
            <div key={w.id}>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/60 bg-surface p-4">
                <div>
                  <div className="font-semibold text-ink">{w.title}</div>
                  <div className="text-xs text-muted">
                    {w.difficulty} · {w.duration_minutes} min · {w.data?.exercises?.length ?? 0} exercises
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onStart(w)}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                  >
                    <Play size={16} /> Start
                  </button>
                  <button
                    onClick={() => {
                      setCreating(false);
                      setEditingId(editingId === w.id ? null : w.id);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-ink"
                  >
                    <Pencil size={16} /> Edit
                  </button>
                  <button
                    onClick={() => viewLogs(w)}
                    className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-ink"
                  >
                    <BarChart3 size={16} /> Logs
                  </button>
                </div>
              </div>

              {editingId === w.id && (
                <div className="mt-3">
                  <WorkoutEditor
                    record={w}
                    t={t}
                    isGuest={isGuest}
                    userId={userId}
                    showToast={showToast}
                    onSaved={() => {
                      setEditingId(null);
                      onReload();
                      showToast(t.profile.saved);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
