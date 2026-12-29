import { X } from 'lucide-react';
import type { WorkoutSession } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  sessions: WorkoutSession[];
  title: string;
  t: Translation;
  onClose: () => void;
}

export default function SessionLogs({ sessions, title, t, onClose }: Props) {
  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">
          Logs · {title}
        </h3>
        <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800" aria-label="Close">
          <X size={18} />
        </button>
      </div>

      {sessions.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">{t.dashboard.noWorkouts}</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {sessions.map((s, i) => (
            <li key={s.id ?? i} className="flex items-center justify-between py-3">
              <div>
                <div className="text-sm text-white">
                  {s.duration_minutes} min · {s.difficulty}
                </div>
                <div className="text-xs text-slate-500">
                  {s.started_at ? new Date(s.started_at).toLocaleString() : ''}
                </div>
              </div>
              <span className="text-xs text-slate-500">{s.logs?.length ?? 0} exercises</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
