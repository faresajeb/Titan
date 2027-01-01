import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import AuthGate from './components/AuthGate';
import Dashboard from './components/Dashboard';
import WorkoutGenerator from './components/WorkoutGenerator';
import WorkoutPlayer from './components/WorkoutPlayer';
import Workouts from './components/Workouts';
import Nutrition from './components/Nutrition';
import Coach from './components/Coach';
import ProfileSettings from './components/ProfileSettings';
import { getTranslation } from './lib/i18n';
import {
  getRequestedRedirect,
  isLoginRoute,
  removeLoginRoute,
} from './lib/auth';
import { signOut } from './lib/authService';
import { ensureProfileRow, profileFields } from './lib/profileService';
import { TAB_IDS } from './lib/constants';
import {
  clearAppData,
  getUserId,
  loadLang,
  loadLocalSessions,
  loadLocalWorkouts,
  loadProfile,
  loadTheme,
  saveLang,
  saveProfile,
  saveTheme,
  STORAGE_KEYS,
} from './lib/storage';
import { supabase } from './lib/supabase';
import { computeStreak, weeklySeries } from './lib/calculators';
import type {
  ActiveWorkout,
  DashboardStats,
  Profile,
  TabId,
  ThemeName,
  WorkoutRecord,
  WorkoutSession,
} from './types';
import type { LangCode } from './lib/constants';

const EMPTY_STATS: DashboardStats = {
  workoutsCompleted: 0,
  minutesTrained: 0,
  currentStreak: 0,
  caloriesBurned: 0,
};

function tabFromPath(): TabId {
  const segment = window.location.pathname.split('/').filter(Boolean)[0];
  // `/profile` was merged into the Profile & Settings screen.
  if (segment === 'profile') return 'settings';
  return segment && (TAB_IDS as readonly string[]).includes(segment) ? (segment as TabId) : 'dashboard';
}

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [userId, setUserId] = useState<string>('');
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    isLoginRoute(window.location) ? getRequestedRedirect() : tabFromPath(),
  );
  const [sessionReady, setSessionReady] = useState(false);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeName>(() => loadTheme());
  const [lang, setLang] = useState<LangCode>(() => loadLang());

  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [weeklyData, setWeeklyData] = useState(() => weeklySeries([]));
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = useMemo(() => getTranslation(lang), [lang]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  }, []);

  // Keep the URL in sync with the active tab (no tokens or personal data in URLs).
  // Never read the URL back here: doing so would revert every tab switch to the previous path.
  useEffect(() => {
    if (isLoginRoute(window.location)) return;
    const target = activeTab === 'dashboard' ? '/' : `/${activeTab}`;
    if (window.location.pathname !== target || window.location.search || window.location.hash) {
      window.history.replaceState(null, '', target);
    }
  }, [activeTab]);

  // Handle browser Back/Forward without interfering with in-app tab switches.
  useEffect(() => {
    const onPopState = () => {
      if (isLoginRoute(window.location)) return;
      setActiveTab(tabFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Listen for Supabase auth state changes (initial session, OAuth callback, sign-in/out).
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const authId = data.session?.user.id ?? null;
      setAuthUserId(authId);
      // Authenticated users need a `profiles` row before any FK-linked insert can succeed.
      if (authId) void ensureProfileRow(authId, loadProfile()).catch(() => {});
      // Clear the /login alias once we know the user is authenticated (or has a local guest profile),
      // so the dashboard is never shown while the URL still says /login and no loop can occur.
      if (isLoginRoute(window.location) && (data.session || loadProfile())) {
        const redirect = data.session ? getRequestedRedirect() : 'dashboard';
        removeLoginRoute();
        window.history.replaceState(null, '', redirect === 'dashboard' ? '/' : `/${redirect}`);
        setActiveTab(redirect);
      }
      setSessionReady(true);
    }).catch(() => {
      if (mounted) setSessionReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        // Supabase exchanged the recovery link into a temporary session; show the new-password form.
        setPasswordRecovery(true);
        setProfile(null);
      } else if (event === 'SIGNED_IN' && session) {
        setPasswordRecovery(false);
        setAuthUserId(session.user.id);
        void ensureProfileRow(session.user.id, loadProfile()).catch(() => {});
        if (isLoginRoute(window.location)) {
          const redirect = getRequestedRedirect();
          removeLoginRoute();
          window.history.replaceState(null, '', redirect === 'dashboard' ? '/' : `/${redirect}`);
          setActiveTab(redirect);
        }
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(false);
        setAuthUserId(null);
        localStorage.removeItem(STORAGE_KEYS.profile);
        localStorage.removeItem(STORAGE_KEYS.userId);
        setUserId(getUserId());
        setProfile(null);
        setActiveTab('dashboard');
        setWorkouts([]);
        setStats(EMPTY_STATS);
        setWeeklyData(weeklySeries([]));
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Init client identity; authenticated users use their Supabase auth UID.
  useEffect(() => {
    setUserId(getUserId());
  }, []);
  const effectiveUserId = authUserId || userId;

  // Apply theme + language direction to <html>.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    saveTheme(theme);
  }, [theme, lang]);

  useEffect(() => {
    saveLang(lang);
  }, [lang]);

  const loadData = useCallback(async (uid: string) => {
    if (!uid) return;
    const guest = Boolean(loadProfile()?.isGuest);
    let workoutRows: WorkoutRecord[] = [];
    let sessions: WorkoutSession[] = [];
    if (guest) {
      workoutRows = loadLocalWorkouts(uid);
      sessions = loadLocalSessions(uid);
    } else {
      try {
        const [w, s] = await Promise.all([
          supabase
            .from('workouts')
            .select('*')
            .eq('user_id', uid)
            .order('created_at', { ascending: false }),
          supabase
            .from('workout_sessions')
            .select('*')
            .eq('user_id', uid)
            .order('started_at', { ascending: false }),
        ]);
        workoutRows = (w.data as WorkoutRecord[]) ?? [];
        sessions = (s.data as WorkoutSession[]) ?? [];
      } catch {
        // Backend unavailable — keep local defaults.
      }
    }
    setWorkouts(workoutRows);
    const timestamps = sessions.map((s) => s.started_at || s.finished_at || '').filter(Boolean);
    const minutes = sessions.reduce((acc, s) => acc + (Number(s.duration_minutes) || 0), 0);
    setWeeklyData(weeklySeries(sessions));
    setStats({
      workoutsCompleted: sessions.length,
      minutesTrained: minutes,
      currentStreak: computeStreak(timestamps),
      caloriesBurned: minutes * 8,
    });
  }, []);

  useEffect(() => {
    if (profile && effectiveUserId) void loadData(effectiveUserId);
  }, [profile, effectiveUserId, loadData]);

  const handleOnboarding = useCallback(async (next: Profile) => {
    saveProfile(next);
    setProfile(next);
    const uid = authUserId || getUserId();
    setUserId(uid);
    // Guest profiles stay local; don't create orphan rows in the backend.
    if (next.isGuest) return;
    try {
      // Link an authenticated user's profile row to auth.users by using their UID as the PK.
      const uid = authUserId || (await supabase.auth.getUser?.().then(({ data }) => data.user?.id).catch(() => undefined));
      if (uid) {
        await ensureProfileRow(uid, next);
        localStorage.setItem(STORAGE_KEYS.profileId, uid);
      } else {
        const { data } = await supabase.from('profiles').insert(profileFields(next)).select().single();
        if (data?.id) localStorage.setItem(STORAGE_KEYS.profileId, data.id);
      }
    } catch {
      // Offline — local profile is still saved.
    }
  }, [authUserId]);

  const handleAuthenticated = useCallback(() => {
    setPasswordRecovery(false);
    const redirect = getRequestedRedirect();
    removeLoginRoute();
    setActiveTab(redirect);
    const next: Profile = { name: 'Athlete', age: 25, height: '', weight: '', level: 'beginner', gender: 'male' };
    setProfile(next);
    void supabase.auth.getUser?.().then(({ data }) => {
      const uid = data.user?.id;
      if (!uid) return;
      setAuthUserId(uid);
      void ensureProfileRow(uid, next).catch(() => {});
    }).catch(() => {});
  }, []);

  const handleProfileSave = useCallback(async (next: Profile) => {
    saveProfile(next);
    setProfile(next);
    if (next.isGuest) return;
    const uid = authUserId || effectiveUserId;
    if (!uid) return;
    try {
      await ensureProfileRow(uid, next);
      localStorage.setItem(STORAGE_KEYS.profileId, uid);
    } catch {
      // Offline — local profile is still saved.
    }
  }, [authUserId, effectiveUserId]);

  const handleLogout = useCallback(() => {
    setAuthUserId(null);
    localStorage.removeItem(STORAGE_KEYS.profile);
    localStorage.removeItem(STORAGE_KEYS.userId);
    setUserId(getUserId());
    void signOut();
    setProfile(null);
    setActiveTab('dashboard');
  }, []);

  const handleResetData = useCallback(() => {
    if (window.confirm(t.settings.resetData + '?')) {
      void signOut();
      clearAppData();
      window.location.reload();
    }
  }, [t]);

  if (!sessionReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app text-muted" role="status">
        <span className="sr-only">Loading…</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <AuthGate
        t={t}
        onComplete={handleOnboarding}
        onAuthenticated={handleAuthenticated}
        recovery={passwordRecovery}
      />
    );
  }

  const recent = workouts.slice(0, 5);
  const isGuest = Boolean(profile.isGuest);

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            profile={profile}
            stats={stats}
            weekly={weeklyData}
            recent={recent}
            t={t}
            theme={theme}
            onGenerate={() => setActiveTab('workout')}
            onOpenWorkout={(record) => {
              setActiveWorkout({ plan: record.data, workoutId: record.id });
              setActiveTab('workouts');
            }}
          />
        );
      case 'workout':
        return (
          <WorkoutGenerator
            profile={profile}
            lang={lang}
            userId={effectiveUserId}
            isGuest={isGuest}
            t={t}
            onSaved={() => void loadData(effectiveUserId)}
            onStart={(plan, workoutId) => {
              setActiveWorkout({ plan, workoutId });
              setActiveTab('workouts');
            }}
            showToast={showToast}
          />
        );
      case 'workouts':
        return (
          <Workouts
            workouts={workouts}
            t={t}
            userId={effectiveUserId}
            isGuest={isGuest}
            onStart={(record) => setActiveWorkout({ plan: record.data, workoutId: record.id })}
            onReload={() => void loadData(effectiveUserId)}
            showToast={showToast}
          />
        );
      case 'nutrition':
        return <Nutrition profile={profile} userId={effectiveUserId} isGuest={isGuest} t={t} showToast={showToast} />;
      case 'coach':
        return <Coach profile={profile} t={t} />;
      case 'settings':
        return (
          <ProfileSettings
            profile={profile}
            t={t}
            theme={theme}
            setTheme={setTheme}
            lang={lang}
            setLang={setLang}
            onSave={(next) => void handleProfileSave(next)}
            onDeleteAccount={() => {
              if (window.confirm(t.profile.deleteAccount + '?')) handleLogout();
            }}
            onLogout={handleLogout}
            onResetData={handleResetData}
            showToast={showToast}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-app text-ink">
      <Sidebar
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          setActiveWorkout(null);
        }}
        profile={profile}
        t={t}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-5xl p-4 md:p-8">
          {activeWorkout ? (
            <WorkoutPlayer
              active={activeWorkout}
              userId={effectiveUserId}
              isGuest={isGuest}
              t={t}
              onExit={() => setActiveWorkout(null)}
              onFinish={() => {
                setActiveWorkout(null);
                void loadData(effectiveUserId);
              }}
            />
          ) : (
            renderTab()
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
