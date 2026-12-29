import { useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import type { Profile } from '../types';
import { GENDERS, LEVELS } from '../lib/constants';
import type { Translation } from '../lib/i18n';

interface Props {
  t: Translation;
  onComplete: (profile: Profile) => void;
}

type Step = 'auth' | 'personal' | 'fitness';

const BG_IMAGE =
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
  encodeURIComponent(
    'dark moody empty gym interior with rows of dumbbells and weight plates, dramatic blue cinematic lighting, low key photorealistic, wide shot',
  ) +
  '&image_size=landscape_16_9';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.46 2.24-1.21 3.05-.79.86-2.06 1.52-3.11 1.44-.13-1.1.44-2.27 1.2-3.08.83-.9 2.27-1.55 3.12-1.41zM20.9 17.02c-.55 1.26-.82 1.82-1.53 2.94-.99 1.55-2.38 3.48-4.11 3.5-1.53.02-1.93-1-4.01-.99-2.08.01-2.52 1.02-4.05 1-1.73-.02-3.05-1.76-4.04-3.31C.94 17.62.67 12.92 2.16 10.5c1.06-1.72 2.74-2.72 4.31-2.72 1.6 0 2.61 1.01 3.94 1.01 1.29 0 2.07-1.01 3.93-1.01 1.4 0 2.88.77 3.94 2.09-3.46 1.9-2.9 6.76.82 8.15z" />
    </svg>
  );
}

export default function AuthGate({ t, onComplete }: Props) {
  const [step, setStep] = useState<Step>('auth');
  const [isGuest, setIsGuest] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState(GENDERS[0].value);
  const [level, setLevel] = useState(LEVELS[0].value);
  const [genetics, setGenetics] = useState('');

  const providerSignIn = () => {
    setIsGuest(false);
    setStep('personal');
  };
  const guestSignIn = () => {
    setIsGuest(true);
    setStep('personal');
  };

  const finish = () => {
    onComplete({
      name: name.trim() || (isGuest ? 'Guest' : 'Athlete'),
      age: parseInt(age, 10) || 25,
      height,
      weight,
      level,
      gender,
      geneticAdvantages: genetics,
      isGuest,
    });
  };

  const inputClass =
    'w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: `url(${BG_IMAGE})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/80 to-slate-950" />

      <div className="relative w-full max-w-md animate-fade-in rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold text-emerald-400">{t.auth.welcome}</h1>
          <p className="mt-2 text-sm text-slate-400">{t.auth.signInPrompt}</p>
        </div>

        {step === 'auth' && (
          <div className="space-y-3">
            <button
              onClick={providerSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 font-semibold text-slate-900 hover:bg-slate-100"
            >
              <GoogleIcon /> {t.auth.continueGoogle}
            </button>
            <button
              onClick={providerSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700 bg-slate-800/70 py-3 font-semibold text-white hover:bg-slate-800"
            >
              <AppleIcon /> {t.auth.continueApple}
            </button>
            <button
              onClick={providerSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#1877F2] py-3 font-semibold text-white hover:brightness-110"
            >
              {t.auth.continueFacebook}
            </button>
            <button
              onClick={guestSignIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-slate-700 py-3 font-semibold text-white hover:bg-slate-600"
            >
              {t.auth.continueGuest}
            </button>

            <div className="flex items-center gap-3 py-2 text-xs text-slate-500">
              <div className="h-px flex-1 bg-white/10" />
              <span>{t.auth.orEmail}</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <input className={inputClass} placeholder={t.auth.email} type="email" />
            <input className={inputClass} placeholder={t.auth.password} type="password" />
            <button
              onClick={providerSignIn}
              className="w-full rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-400"
            >
              {t.auth.signIn}
            </button>
            <button
              onClick={guestSignIn}
              className="flex w-full items-center justify-center gap-2 py-2 text-sm text-slate-400 hover:text-white"
            >
              <UserIcon size={16} /> {t.auth.continueGuest}
            </button>
          </div>
        )}

        {step === 'personal' && (
          <div className="space-y-3">
            <h2 className="text-center text-lg font-semibold text-white">{t.auth.personal}</h2>
            <input
              className={inputClass}
              placeholder={t.auth.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder={t.auth.age}
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder={t.auth.height}
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder={t.auth.weight}
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
            <button
              onClick={() => setStep('fitness')}
              className="w-full rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-400"
            >
              {t.auth.continue}
            </button>
          </div>
        )}

        {step === 'fitness' && (
          <div className="space-y-3">
            <h2 className="text-center text-lg font-semibold text-white">{t.auth.fitness}</h2>
            <label className="block text-sm text-slate-400">{t.auth.gender}</label>
            <select className={inputClass} value={gender} onChange={(e) => setGender(e.target.value)}>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
            <label className="block text-sm text-slate-400">{t.auth.level}</label>
            <select className={inputClass} value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <textarea
              className={inputClass}
              placeholder={t.auth.genetics}
              rows={2}
              value={genetics}
              onChange={(e) => setGenetics(e.target.value)}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setStep('personal')}
                className="w-1/3 rounded-xl border border-slate-700 py-3 font-medium text-slate-300 hover:bg-slate-800"
              >
                {t.auth.back}
              </button>
              <button
                onClick={finish}
                className="flex-1 rounded-xl bg-emerald-500 py-3 font-semibold text-white hover:bg-emerald-400"
              >
                {t.auth.finish}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
