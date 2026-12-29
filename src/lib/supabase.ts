import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY — running in offline mode.');
}

const REMEMBER_KEY = 'titanRememberSession';

/** Persist the user's "remember me" preference (true by default, matching SDK defaults). */
export function setRememberSession(remember: boolean): void {
  try {
    localStorage.setItem(REMEMBER_KEY, remember ? 'true' : 'false');
  } catch {
    // Storage blocked — fall back to session-only behavior.
    try {
      localStorage.removeItem(REMEMBER_KEY);
    } catch {
      // Ignore.
    }
  }
}

export function getRememberSession(): boolean {
  try {
    return localStorage.getItem(REMEMBER_KEY) !== 'false';
  } catch {
    return false;
  }
}

/**
 * Let the Supabase SDK choose localStorage (remembered) or sessionStorage (this tab only).
 * Tokens are handled exclusively by the SDK; never copy them into custom app state or URLs.
 */
const authStorage: SupportedStorage = {
  getItem(key) {
    try {
      return (getRememberSession() ? localStorage : sessionStorage).getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      (getRememberSession() ? localStorage : sessionStorage).setItem(key, value);
    } catch {
      // Ignore storage quota / private-mode errors.
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Ignore.
    }
  },
};

// Placeholder values keep the SDK from throwing at startup when env vars are absent;
// requests then fail and callers fall back to local state.
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'public-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: authStorage,
    },
  },
);
