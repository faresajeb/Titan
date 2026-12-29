import { useState } from 'react';
import { LogOut, Save, Trash2 } from 'lucide-react';
import { GENDERS, LEVELS, optionLabel } from '../lib/constants';
import type { Profile as ProfileType } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: ProfileType;
  t: Translation;
  onSave: (profile: ProfileType) => void;
  onDeleteAccount: () => void;
  onLogout: () => void;
  showToast: (msg: string) => void;
}

export default function Profile({ profile, t, onSave, onDeleteAccount, onLogout, showToast }: Props) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age || ''));
  const [height, setHeight] = useState(profile.height || '');
  const [weight, setWeight] = useState(profile.weight || '');
  const [level, setLevel] = useState(profile.level);
  const [gender, setGender] = useState(profile.gender);
  const [genetics, setGenetics] = useState(profile.geneticAdvantages || '');

  const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none';

  const handleSave = () => {
    onSave({
      ...profile,
      name: name.trim() || profile.name,
      age: parseInt(age, 10) || profile.age,
      height,
      weight,
      level,
      gender,
      geneticAdvantages: genetics,
    });
    showToast(t.profile.saved);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold">{t.profile.title}</h1>

      <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white">
          {(name || 'U').charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="text-lg font-semibold text-white">{name}</div>
          <div className="text-sm text-slate-400">
            {optionLabel(LEVELS, level)} · {optionLabel(GENDERS, gender)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-300">{t.profile.personal}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t.profile.name}>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label={t.profile.age}>
            <input className={inputClass} type="number" value={age} onChange={(e) => setAge(e.target.value)} />
          </Field>
          <Field label={t.profile.height}>
            <input className={inputClass} type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
          </Field>
          <Field label={t.profile.weight}>
            <input className={inputClass} type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-300">{t.profile.fitness}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t.profile.level}>
            <select className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.profile.gender}>
            <select className={inputClass} value={gender} onChange={(e) => setGender(e.target.value)}>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.profile.genetics} full>
            <textarea
              className={inputClass}
              rows={2}
              value={genetics}
              onChange={(e) => setGenetics(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-500"
        >
          <Save size={18} /> {t.profile.save}
        </button>
        <button
          onClick={() => window.alert('Change password is not available in this build.')}
          className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
        >
          {t.profile.changePassword}
        </button>
        <button
          onClick={onDeleteAccount}
          className="inline-flex items-center gap-2 rounded-lg border border-rose-900 px-5 py-2.5 text-sm text-rose-400 hover:bg-rose-950/40"
        >
          <Trash2 size={18} /> {t.profile.deleteAccount}
        </button>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
        >
          <LogOut size={18} /> {t.profile.logout}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="mb-1 block text-xs text-slate-400">{label}</label>
      {children}
    </div>
  );
}
