import { useState } from 'react';
import {
  KeyRound,
  Languages,
  Loader2,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  ShieldAlert,
  Sun,
  Trash2,
} from 'lucide-react';
import { GENDERS, LEVELS, LANGUAGES, optionLabel, type LangCode } from '../lib/constants';
import { requestPasswordReset } from '../lib/authService';
import { supabase } from '../lib/supabase';
import type { Profile as ProfileType, ThemeName } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  profile: ProfileType;
  t: Translation;
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  onSave: (profile: ProfileType) => void;
  onDeleteAccount: () => void;
  onLogout: () => void;
  onResetData: () => void;
  showToast: (msg: string) => void;
}

const inputClass =
  'w-full rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ink placeholder:text-subtle focus:border-emerald-500 focus:outline-none';

export default function ProfileSettings({
  profile,
  t,
  theme,
  setTheme,
  lang,
  setLang,
  onSave,
  onDeleteAccount,
  onLogout,
  onResetData,
  showToast,
}: Props) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age || ''));
  const [height, setHeight] = useState(profile.height || '');
  const [weight, setWeight] = useState(profile.weight || '');
  const [level, setLevel] = useState(profile.level);
  const [gender, setGender] = useState(profile.gender);
  const [genetics, setGenetics] = useState(profile.geneticAdvantages || '');
  const [sendingReset, setSendingReset] = useState(false);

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

  const handleChangePassword = async () => {
    if (sendingReset) return;
    setSendingReset(true);
    try {
      const { data } = await supabase.auth.getUser();
      const email = data.user?.email;
      if (!email) {
        showToast(t.auth.errorGeneric);
        return;
      }
      const result = await requestPasswordReset(email);
      showToast(result.ok ? t.settings.passwordSent : t.auth.errorGeneric);
    } catch {
      showToast(t.auth.errorGeneric);
    } finally {
      setSendingReset(false);
    }
  };

  const displayName = name.trim() || profile.name || 'Athlete';

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t.settings.title}</h1>
        <p className="mt-1 text-sm text-muted">{t.settings.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Profile */}
        <section className="rounded-2xl border border-line/60 bg-surface">
          <div className="flex items-center gap-4 border-b border-line/60 p-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-2xl font-bold text-white shadow-lg shadow-emerald-500/20">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold text-ink">{displayName}</h2>
                {profile.isGuest && (
                  <span className="rounded-full border border-line/70 bg-elevated/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                    Guest
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-muted">
                {optionLabel(LEVELS, level)} · {optionLabel(GENDERS, gender)}
              </p>
            </div>
          </div>

          <div className="space-y-6 p-5">
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">
                {t.profile.personal}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t.profile.name}>
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </Field>
                <Field label={t.profile.age}>
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={120}
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </Field>
                <Field label={`${t.profile.height} (cm)`}>
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={300}
                    inputMode="decimal"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                  />
                </Field>
                <Field label={`${t.profile.weight} (kg)`}>
                  <input
                    className={inputClass}
                    type="number"
                    min={1}
                    max={500}
                    inputMode="decimal"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">
                {t.profile.fitness}
              </h3>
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
                    className={`${inputClass} resize-y`}
                    rows={2}
                    value={genetics}
                    onChange={(e) => setGenetics(e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 px-5 py-4">
            <p className="text-xs text-subtle">
              {profile.isGuest ? t.settings.guestHint : t.settings.syncedHint}
            </p>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
            >
              <Save size={16} /> {t.profile.save}
            </button>
          </div>
        </section>

        {/* Preferences + account */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-line/60 bg-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Monitor size={16} className="text-emerald-500" /> {t.settings.appearance}
            </h2>
            <p className="mt-1 text-xs text-subtle">{t.settings.theme}</p>
            <div className="mt-3 flex gap-3">
              {(
                [
                  { value: 'dark', label: t.settings.dark, icon: Moon },
                  { value: 'light', label: t.settings.light, icon: Sun },
                ] as { value: ThemeName; label: string; icon: typeof Moon }[]
              ).map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  aria-pressed={theme === value}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                    theme === value
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-ink'
                      : 'border-line/60 bg-elevated/40 text-muted hover:border-line hover:bg-elevated hover:text-ink'
                  }`}
                >
                  <Icon size={18} /> {label}
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-line/60 pt-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <Languages size={16} className="text-emerald-500" /> {t.settings.language}
                </span>
                <select
                  className={inputClass}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as LangCode)}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-line/60 bg-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldAlert size={16} className="text-emerald-500" /> {t.settings.account}
            </h2>

            <div className="mt-4 space-y-3">
              {!profile.isGuest && (
                <div className="rounded-xl border border-line/60 bg-elevated/30 p-3">
                  <div className="flex items-start gap-3">
                    <KeyRound size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink">{t.settings.password}</div>
                      <p className="mt-0.5 text-xs leading-5 text-subtle">{t.settings.passwordHint}</p>
                      <button
                        type="button"
                        onClick={handleChangePassword}
                        disabled={sendingReset}
                        className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-emerald-500/50 hover:bg-elevated disabled:opacity-60 focus:outline-none focus-visible:border-emerald-500"
                      >
                        {sendingReset ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />}
                        {t.profile.changePassword}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-ink"
              >
                <LogOut size={16} /> {t.settings.logout}
              </button>

              <div className="space-y-2 border-t border-line/60 pt-3">
                <button
                  type="button"
                  onClick={onResetData}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/40 px-4 py-2.5 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
                >
                  <RotateCcw size={16} /> {t.settings.resetData}
                </button>
                <button
                  type="button"
                  onClick={onDeleteAccount}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/40 px-4 py-2.5 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
                >
                  <Trash2 size={16} /> {t.profile.deleteAccount}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={full ? 'block sm:col-span-2' : 'block'}>
      <span className="mb-1 block text-xs text-muted">{label}</span>
      {children}
    </label>
  );
}
