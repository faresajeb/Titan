import { Activity, Clock, Dumbbell, Flame, Play, Sparkles } from 'lucide-react';
import WeeklyChart from './WeeklyChart';
import { LEVELS, optionLabel } from '../lib/constants';
import type { DashboardStats, Profile, WorkoutRecord } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: Profile;
  stats: DashboardStats;
  weekly: { day: string; minutes: number }[];
  recent: WorkoutRecord[];
  t: Translation;
  onGenerate: () => void;
  onOpenWorkout: (record: WorkoutRecord) => void;
}

export default function Dashboard({
  profile,
  stats,
  weekly,
  recent,
  t,
  onGenerate,
  onOpenWorkout,
}: Props) {
  const cards = [
    { label: t.dashboard.workouts, value: stats.workoutsCompleted, icon: Dumbbell, color: 'text-slate-300' },
    { label: t.dashboard.minutes, value: stats.minutesTrained, icon: Clock, color: 'text-emerald-400' },
    { label: t.dashboard.streak, value: stats.currentStreak, icon: Activity, color: 'text-orange-400' },
    { label: t.dashboard.calories, value: stats.caloriesBurned, icon: Flame, color: 'text-rose-500' },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">
          {t.dashboard.welcome}, {profile.name}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.dashboard.currentLevel}:{' '}
          <span className="font-semibold text-emerald-400">{optionLabel(LEVELS, profile.level)}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-slate-900 p-5">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
              <Icon size={20} className={color} />
            </div>
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">
              {label}
            </div>
          </div>
        ))}
      </div>

      <WeeklyChart data={weekly} title={t.dashboard.weeklyActivity} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-6">
          <h2 className="text-xl font-bold text-white">{t.dashboard.generateToday}</h2>
          <button
            onClick={onGenerate}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2.5 font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            <Sparkles size={16} />
            {t.dashboard.generatePlan}
          </button>
        </div>

        <div className="rounded-2xl border border-white/5 bg-slate-900 p-5">
          <h2 className="mb-2 text-base font-bold text-white">{t.dashboard.workouts}</h2>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">{t.dashboard.noWorkouts}</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recent.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <span className="truncate font-medium text-white">{w.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm text-slate-500">{w.duration_minutes} min</span>
                    <button
                      onClick={() => onOpenWorkout(w)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-400"
                    >
                      <Play size={14} />
                      {t.dashboard.start}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
