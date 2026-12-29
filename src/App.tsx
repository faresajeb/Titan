import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import AuthGate from './components/AuthGate';
import Dashboard from './components/Dashboard';
import WorkoutGenerator from './components/WorkoutGenerator';
import WorkoutPlayer from './components/WorkoutPlayer';
import Workouts from './components/Workouts';
import Nutrition from './components/Nutrition';
import Coach from './components/Coach';
import ProfileScreen from './components/Profile';
import Settings from './components/Settings';
import { getTranslation } from './lib/i18n';
import {
  clearAppData,
  getUserId,
  loadLang,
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

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [userId, setUserId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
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

  // Init client identity.
  useEffect(() => {
    setUserId(getUserId());
  }, []);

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
    try {
      const { data: workoutRows } = await supabase
        .from('workouts')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      setWorkouts((workoutRows as WorkoutRecord[]) ?? []);

      const { data: sessions } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('user_id', uid)
        .order('started_at', { ascending: false });
      const list = (sessions as WorkoutSession[]) ?? [];
      const timestamps = list.map((s) => s.started_at || s.finished_at || '').filter(Boolean);
      const minutes = list.reduce((acc, s) => acc + (Number(s.duration_minutes) || 0), 0);
      setWeeklyData(weeklySeries(list));
      setStats({
        workoutsCompleted: list.length,
        minutesTrained: minutes,
        currentStreak: computeStreak(timestamps),
        caloriesBurned: minutes * 8,
      });
    } catch {
      // Backend unavailable — keep local defaults.
    }
  }, []);

  useEffect(() => {
    if (profile && userId) void loadData(userId);
  }, [profile, userId, loadData]);

  const handleOnboarding = useCallback(async (next: Profile) => {
    saveProfile(next);
    setProfile(next);
    const uid = getUserId();
    setUserId(uid);
    try {
      const { data } = await supabase
        .from('profiles')
        .insert({
          name: next.name,
          age: next.age,
          height: next.height,
          weight: next.weight,
          gender: next.gender,
          level: next.level,
          genetics: next.geneticAdvantages,
        })
        .select()
        .single();
      if (data?.id) {
        localStorage.setItem(STORAGE_KEYS.profileId, data.id);
      }
    } catch {
      // Offline — local profile is still saved.
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.profile);
    setProfile(null);
    setActiveTab('dashboard');
  }, []);

  const handleResetData = useCallback(() => {
    if (window.confirm(t.settings.resetData + '?')) {
      clearAppData();
      window.location.reload();
    }
  }, [t]);

  if (!profile) {
    return <AuthGate t={t} onComplete={handleOnboarding} />;
  }

  const recent = workouts.slice(0, 5);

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
            userId={userId}
            t={t}
            onSaved={() => void loadData(userId)}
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
            userId={userId}
            onStart={(record) => setActiveWorkout({ plan: record.data, workoutId: record.id })}
            onReload={() => void loadData(userId)}
            showToast={showToast}
          />
        );
      case 'nutrition':
        return <Nutrition profile={profile} userId={userId} t={t} showToast={showToast} />;
      case 'coach':
        return <Coach profile={profile} t={t} />;
      case 'profile':
        return (
          <ProfileScreen
            profile={profile}
            t={t}
            onSave={(next) => {
              saveProfile(next);
              setProfile(next);
            }}
            onDeleteAccount={() => {
              if (window.confirm(t.profile.deleteAccount + '?')) handleLogout();
            }}
            onLogout={handleLogout}
            showToast={showToast}
          />
        );
      case 'settings':
        return (
          <Settings
            theme={theme}
            setTheme={setTheme}
            lang={lang}
            setLang={setLang}
            t={t}
            onResetData={handleResetData}
            onLogout={handleLogout}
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
              userId={userId}
              t={t}
              onExit={() => setActiveWorkout(null)}
              onFinish={() => {
                setActiveWorkout(null);
                void loadData(userId);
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
