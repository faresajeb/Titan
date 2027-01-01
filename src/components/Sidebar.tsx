import {
  Activity,
  Dumbbell,
  Flame,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Settings as SettingsIcon,
  X,
} from 'lucide-react';
import type { Profile, TabId } from '../types';
import type { Translation } from '../lib/i18n';

interface Props {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  profile: Profile;
  t: Translation;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  onLogout: () => void;
}

const NAV: { id: TabId; icon: typeof LayoutGrid; key: keyof Translation['nav'] }[] = [
  { id: 'dashboard', icon: LayoutGrid, key: 'dashboard' },
  { id: 'workout', icon: Dumbbell, key: 'workout' },
  { id: 'workouts', icon: Activity, key: 'workouts' },
  { id: 'nutrition', icon: Flame, key: 'nutrition' },
  { id: 'coach', icon: MessageSquare, key: 'coach' },
  { id: 'settings', icon: SettingsIcon, key: 'settings' },
];

export default function Sidebar({
  activeTab,
  onSelect,
  profile,
  t,
  mobileOpen,
  setMobileOpen,
  onLogout,
}: Props) {
  const NavList = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex-1 space-y-2 px-2">
      {NAV.map(({ id, icon: Icon, key }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => {
              onSelect(id);
              onNavigate?.();
            }}
            aria-current={active ? 'page' : undefined}
            className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
              active
                ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-600 shadow-[0_0_24px_rgba(16,185,129,0.08)] dark:border-emerald-200/70 dark:text-emerald-400'
                : 'border-transparent text-muted hover:bg-elevated/80 hover:text-ink'
            }`}
          >
            <Icon size={20} strokeWidth={1.9} className="shrink-0" />
            <span>{t.nav[key]}</span>
          </button>
        );
      })}
    </nav>
  );

  const Logo = () => (
    <div className="px-5 pb-6 pt-7">
      <div className="text-[29px] font-extrabold italic leading-none tracking-tight text-emerald-500 dark:text-emerald-400">
        {t.nav.appName}
      </div>
      <div className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-subtle">
        {t.nav.tagline}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/60 bg-app px-4 py-3 md:hidden">
        <div className="flex flex-col">
          <span className="text-2xl font-extrabold italic leading-none tracking-tight text-emerald-500 dark:text-emerald-400">
            {t.nav.appName}
          </span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-subtle">
            {t.nav.tagline}
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-muted hover:bg-elevated/70 hover:text-ink"
          aria-label="Menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-20 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[264px] flex-col bg-app pt-2">
            <Logo />
            <NavList onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={onLogout}
              className="m-3 flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium text-muted hover:bg-elevated/80 hover:text-ink"
            >
              <LogOut size={20} strokeWidth={1.9} />
              {t.nav.logout}
            </button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-[264px] flex-col border-r border-line/60 bg-app md:flex">
        <Logo />
        <NavList />
        <div className="border-t border-line/60 p-3">
          <div className="mb-2 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white">
              {(profile.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-ink">{profile.name}</div>
              <div className="truncate text-xs text-subtle">{profile.level}</div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium text-muted hover:bg-elevated/80 hover:text-ink"
          >
            <LogOut size={20} strokeWidth={1.9} />
            {t.nav.logout}
          </button>
        </div>
      </aside>
    </>
  );
}
