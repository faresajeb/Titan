import { Languages, LogOut, Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { LANGUAGES, type LangCode } from '../lib/constants';
import type { ThemeName } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: Translation;
  onResetData: () => void;
  onLogout: () => void;
}

export default function Settings({ theme, setTheme, lang, setLang, t, onResetData, onLogout }: Props) {
  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-ink">{t.settings.title}</h1>

      <section className="rounded-2xl border border-line/60 bg-surface p-5">
        <h2 className="mb-1 text-sm font-semibold text-muted">{t.settings.appearance}</h2>
        <p className="mb-4 text-xs text-subtle">{t.settings.theme}</p>
        <div className="flex gap-3">
          {(
            [
              { value: 'dark', label: t.settings.dark, icon: Moon },
              { value: 'light', label: t.settings.light, icon: Sun },
            ] as { value: ThemeName; label: string; icon: typeof Moon }[]
          ).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                theme === value
                  ? 'border-emerald-500 bg-emerald-600/20 text-ink'
                  : 'border-line/60 bg-elevated/60 text-muted hover:bg-elevated'
              }`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line/60 bg-surface p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted">
          <Languages size={16} /> {t.settings.language}
        </h2>
        <select
          className="w-full rounded-lg border border-line bg-elevated px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:outline-none"
          value={lang}
          onChange={(e) => setLang(e.target.value as LangCode)}
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </section>

      <section className="rounded-2xl border border-line/60 bg-surface p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted">
          <Monitor size={16} /> {t.settings.data}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onResetData}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/50 px-5 py-2.5 text-sm text-rose-500 hover:bg-rose-500/10"
          >
            <RotateCcw size={18} /> {t.settings.resetData}
          </button>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-5 py-2.5 text-sm text-muted hover:bg-elevated hover:text-ink"
          >
            <LogOut size={18} /> {t.settings.logout}
          </button>
        </div>
      </section>
    </div>
  );
}
