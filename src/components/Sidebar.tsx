import {
  Dumbbell,
  Flame,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  MessageSquare,
  Settings as SettingsIcon,
  User as UserIcon,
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

const NAV: { id: TabId; icon: typeof LayoutDashboard; key: keyof Translation['nav'] }[] = [
  { id: 'dashboard', icon: LayoutDashboard, key: 'dashboard' },
  { id: 'workout', icon: Dumbbell, key: 'workout' },
  { id: 'workouts', icon: LineChart, key: 'workouts' },
  { id: 'nutrition', icon: Flame, key: 'nutrition' },
  { id: 'coach', icon: MessageSquare, key: 'coach' },
  { id: 'profile', icon: UserIcon, key: 'profile' },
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
    <nav className="flex-1 space-y-1 px-3">
      {NAV.map(({ id, icon: Icon, key }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => {
              onSelect(id);
              onNavigate?.();
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'text-muted hover:bg-elevated/60 hover:text-ink'
            }`}
          >
            <Icon size={18} />
            <span>{t.nav[key]}</span>
          </button>
        );
      })}
    </nav>
  );

  const Logo = () => (
    <div className="px-6 py-7">
      <div className="text-3xl font-extrabold italic tracking-tight text-ink">
        <span className="text-4xl text-emerald-500">{t.nav.appName.charAt(0)}</span>
        {t.nav.appName.slice(1)}
      </div>
      <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-subtle">
        {t.nav.tagline}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line/60 bg-app px-4 py-3 md:hidden">
        <div className="flex flex-col">
          <span className="text-xl font-extrabold italic tracking-tight text-ink">
            <span className="text-2xl text-emerald-500">{t.nav.appName.charAt(0)}</span>
            {t.nav.appName.slice(1)}
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-subtle">
            {t.nav.tagline}
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-muted hover:bg-elevated/60 hover:text-ink"
          aria-label="Menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-20 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-app pt-4">
            <Logo />
            <NavList onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={onLogout}
              className="m-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-elevated/60 hover:text-ink"
            >
              <LogOut size={18} />
              {t.nav.logout}
            </button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r border-line/60 bg-app md:flex">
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
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-elevated/60 hover:text-ink"
          >
            <LogOut size={18} />
            {t.nav.logout}
          </button>
        </div>
      </aside>
    </>
  );
}
