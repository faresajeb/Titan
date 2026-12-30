import type { LangCode } from './constants';
import type { MealLog, Profile, ThemeName, WorkoutRecord, WorkoutSession } from '../types';

export const STORAGE_KEYS = {
  profile: 'titanProfile',
  userId: 'titanUserId',
  profileId: 'titanProfileId',
  theme: 'titanTheme',
  lang: 'titanLang',
} as const;

/** localStorage key for a user's cached daily food log. */
export const dailyLogKey = (userOrGuest: string, dateString: string): string =>
  `titanDailyLog:${userOrGuest || 'guest'}:${dateString}`;

/** localStorage keys for guest plans and sessions (guests have no `profiles` row). */
const localWorkoutsKey = (userOrGuest: string): string => `titanWorkouts:${userOrGuest || 'guest'}`;
const localSessionsKey = (userOrGuest: string): string => `titanSessions:${userOrGuest || 'guest'}`;

export const loadLocalWorkouts = (userOrGuest: string): WorkoutRecord[] => {
  try {
    return JSON.parse(localStorage.getItem(localWorkoutsKey(userOrGuest)) || '[]') as WorkoutRecord[];
  } catch {
    return [];
  }
};

export const saveLocalWorkouts = (userOrGuest: string, rows: WorkoutRecord[]): void => {
  localStorage.setItem(localWorkoutsKey(userOrGuest), JSON.stringify(rows));
};

export const loadLocalSessions = (userOrGuest: string): WorkoutSession[] => {
  try {
    return JSON.parse(localStorage.getItem(localSessionsKey(userOrGuest)) || '[]') as WorkoutSession[];
  } catch {
    return [];
  }
};

export const saveLocalSessions = (userOrGuest: string, rows: WorkoutSession[]): void => {
  localStorage.setItem(localSessionsKey(userOrGuest), JSON.stringify(rows));
};

/** Local YYYY-MM-DD date string. */
export const dateString = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export function getUserId(): string {
  let id = localStorage.getItem(STORAGE_KEYS.userId);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(STORAGE_KEYS.userId, id);
  }
  return id;
}

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}

export function loadTheme(): ThemeName {
  return (localStorage.getItem(STORAGE_KEYS.theme) as ThemeName) || 'dark';
}

export function saveTheme(theme: ThemeName): void {
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

export function loadLang(): LangCode {
  return (localStorage.getItem(STORAGE_KEYS.lang) as LangCode) || 'en';
}

export function saveLang(lang: LangCode): void {
  localStorage.setItem(STORAGE_KEYS.lang, lang);
}

export function loadDailyLog(userOrGuest: string, ds: string = dateString()): MealLog[] {
  try {
    const raw = localStorage.getItem(dailyLogKey(userOrGuest, ds));
    return raw ? (JSON.parse(raw) as MealLog[]) : [];
  } catch {
    return [];
  }
}

export function saveDailyLog(userOrGuest: string, meals: MealLog[], ds: string = dateString()): void {
  localStorage.setItem(dailyLogKey(userOrGuest, ds), JSON.stringify(meals));
}

export function clearAppData(): void {
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  Object.keys(localStorage)
    .filter((k) => k.startsWith('titanDailyLog:') || k.startsWith('titanWorkouts:') || k.startsWith('titanSessions:'))
    .forEach((k) => localStorage.removeItem(k));
}
