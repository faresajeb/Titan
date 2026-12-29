import { useState } from 'react';
import { Clock, Dumbbell, Loader2, Play, Save, Sparkles, TrendingUp } from 'lucide-react';
import {
  EQUIPMENT,
  FREQUENCIES,
  GOALS,
  LEVELS,
  SESSION_FOCUS,
  SPLITS,
  type LangCode,
  type Option,
} from '../lib/constants';
import { generateWorkout } from '../lib/ai';
import { supabase } from '../lib/supabase';
import type { Profile, WorkoutPlan } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: Profile;
  lang: LangCode;
  userId: string;
  t: Translation;
  onSaved: () => void;
  onStart: (plan: WorkoutPlan, workoutId: string) => void;
  showToast: (msg: string) => void;
}

export default function WorkoutGenerator({
  profile,
  lang,
  userId,
  t,
  onSaved,
  onStart,
  showToast,
}: Props) {
  const [goal, setGoal] = useState(GOALS[0].value);
  const [split, setSplit] = useState(SPLITS[0].value);
  const [focus, setFocus] = useState(SESSION_FOCUS[1].value);
  const [experience, setExperience] = useState(profile.level || LEVELS[0].value);
  const [frequency, setFrequency] = useState(FREQUENCIES[1].value);
  const [duration, setDuration] = useState('45');
  const [equipment, setEquipment] = useState(EQUIPMENT[0].value);

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string>('');

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white focus:border-emerald-500 focus:outline-none';

  const field = (label: string, options: Option[], value: string, onChange: (v: string) => void) => (
    <div>
      <label className="mb-1.5 block text-sm text-slate-400">{label}</label>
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
    setLoading(true);
    setSavedId('');
    try {
      const result = await generateWorkout({
        goal,
        split,
        focus,
        experience,
        frequency,
        duration,
        equipment,
        language: lang,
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
      const { data } = await supabase
        .from('workouts')
        .insert({
          user_id: userId,
          title: plan.title,
          duration_minutes: plan.durationMinutes,
          difficulty: plan.difficulty,
          data: plan,
        })
        .select()
        .single();
      if (data?.id) setSavedId(data.id);
      onSaved();
      showToast(t.workout.saved);
    } catch {
      showToast(t.workout.saved);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t.workout.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.workout.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-white/5 bg-slate-900 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {field(t.workout.primaryGoal, GOALS, goal, setGoal)}
          {field(t.workout.weeklySplit, SPLITS, split, setSplit)}
          {field(t.workout.sessionFocus, SESSION_FOCUS, focus, setFocus)}
          {field(t.workout.experience, LEVELS, experience, setExperience)}
          {field(t.workout.frequency, FREQUENCIES, frequency, setFrequency)}
          {field(t.workout.equipment, EQUIPMENT, equipment, setEquipment)}
          <div>
            <label className="mb-1.5 block text-sm text-slate-400">{t.workout.duration}</label>
            <input
              className={inputClass}
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2.5 font-semibold text-white hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
          {loading ? t.workout.generating : t.workout.generate}
        </button>
      </div>

      {plan && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 pb-5">
            <div>
              <h2 className="text-2xl font-bold text-white">{plan.title}</h2>
              <div className="mt-1.5 flex items-center gap-4 text-sm text-slate-400">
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
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                <Play size={16} /> {t.workout.startWorkout}
              </button>
              <button
                onClick={() => setPlan(null)}
                className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white"
              >
                {t.workout.close}
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {t.workout.warmup}
              </div>
              <p className="mt-2 text-sm text-slate-300">{plan.warmup?.join(', ')}</p>
            </div>
            <div className="rounded-xl border border-white/5 bg-slate-900 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                {t.workout.cooldown}
              </div>
              <p className="mt-2 text-sm text-slate-300">{plan.cooldown?.join(', ')}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
              <Dumbbell size={20} className="text-emerald-400" /> {t.workout.routine}
            </h3>
            <div className="space-y-3">
              {plan.exercises?.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-xl border border-white/5 bg-slate-900 p-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-white">{ex.name}</div>
                    <div className="mt-1 flex items-center gap-3 text-sm">
                      <span className="text-emerald-400">
                        {ex.sets} {t.workout.sets}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-emerald-400">
                        {ex.reps} {t.workout.reps}
                      </span>
                    </div>
                    {ex.notes && <p className="mt-1 text-sm italic text-slate-500">{ex.notes}</p>}
                  </div>
                  {ex.rest && (
                    <span className="shrink-0 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-400">
                      {ex.rest}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {plan.weeklySchedule && plan.weeklySchedule.length > 0 && (
            <div>
              <h3 className="mb-2 text-lg font-bold text-white">{t.workout.weeklySchedule}</h3>
              <div className="flex flex-wrap gap-2">
                {plan.weeklySchedule.map((d, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-white/5 bg-slate-800 px-3 py-1.5 text-xs text-slate-300"
                  >
                    <span className="font-semibold text-white">{d.day}</span> · {d.focus}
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
