import { classifyAuthError, getAuthRedirectUrl, normalizeEmail, type AuthFailure } from './auth';
import { isSupabaseConfigured, setRememberSession, supabase, supabaseAnonKey, supabaseUrl } from './supabase';

export type OAuthProvider = 'google' | 'apple';

export type AuthResult<T> = { ok: true; data: T } | { ok: false; error: AuthFailure };

const fail = <T>(error: unknown): AuthResult<T> => ({ ok: false, error: classifyAuthError(error) });

function offlineResult<T>(): AuthResult<T> {
  return {
    ok: false,
    error: {
      kind: isSupabaseConfigured ? 'network' : 'oauth_unavailable',
    },
  };
}

function isOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

/** Sign in with email + password using Supabase Auth. */
export async function signInWithPassword(
  email: string,
  password: string,
  remember: boolean,
): Promise<AuthResult<{ userId: string; emailVerified: boolean }>> {
  if (!isOnline()) return offlineResult();
  setRememberSession(remember);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (error) return fail(error);
    const user = data.user;
    if (!user) return { ok: false, error: { kind: 'invalid_credentials' } };
    return {
      ok: true,
      data: {
        userId: user.id,
        emailVerified: Boolean(user.email_confirmed_at),
      },
    };
  } catch (error) {
    return fail(error);
  }
}

/** Create a new email + password account. Supabase controls confirmation policy. */
export async function signUpWithPassword(
  email: string,
  password: string,
): Promise<AuthResult<{ userId: string; needsVerification: boolean }>> {
  if (!isOnline()) return offlineResult();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: { emailRedirectTo: getAuthRedirectUrl() },
    });
    if (error) return fail(error);
    // When email confirmation is enabled, Supabase may return a user with no identities
    // (anti-enumeration) or a user without a session. Never treat that as account existence.
    const session = data.session;
    const user = data.user;
    const needsVerification = !session || !user?.email_confirmed_at;
    return {
      ok: true,
      data: {
        userId: user?.id ?? '',
        needsVerification,
      },
    };
  } catch (error) {
    return fail(error);
  }
}

/** Send a password recovery link. Always returns ok for valid emails to avoid account enumeration. */
export async function requestPasswordReset(email: string): Promise<AuthResult<true>> {
  if (!isOnline()) return offlineResult();
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
      redirectTo: getAuthRedirectUrl(),
    });
    if (error) return fail(error);
    return { ok: true, data: true };
  } catch (error) {
    return fail(error);
  }
}

/** Complete a password recovery from the recovery link's update session. */
export async function updatePassword(password: string): Promise<AuthResult<true>> {
  if (!isOnline()) return offlineResult();
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return fail(error);
    return { ok: true, data: true };
  } catch (error) {
    return fail(error);
  }
}

/** Resend the email verification message for the currently signed-in user. */
export async function resendVerification(email: string): Promise<AuthResult<true>> {
  if (!isOnline()) return offlineResult();
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: normalizeEmail(email),
      options: { emailRedirectTo: getAuthRedirectUrl() },
    });
    if (error) return fail(error);
    return { ok: true, data: true };
  } catch (error) {
    return fail(error);
  }
}

/**
 * Read the public Supabase Auth settings endpoint to see which OAuth providers are enabled.
 * Checking before redirecting avoids dumping Supabase's raw 400 JSON into the browser.
 */
export async function getOAuthProviderAvailability(): Promise<Record<OAuthProvider, boolean> | null> {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey || !isOnline()) return null;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey },
    });
    if (!response.ok) return null;
    const settings = (await response.json()) as { external?: Record<string, unknown> };
    return {
      google: settings.external?.google === true,
      apple: settings.external?.apple === true,
    };
  } catch {
    return null;
  }
}

/** Start an OAuth/SSO flow. Supabase preserves CSRF state/PKCE internally. */
export async function signInWithOAuth(provider: OAuthProvider): Promise<AuthResult<true>> {
  if (!isOnline()) return offlineResult();
  const availability = await getOAuthProviderAvailability();
  if (availability && !availability[provider]) {
    return { ok: false, error: { kind: 'oauth_unavailable' } };
  }
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: getAuthRedirectUrl() },
    });
    if (error) return fail(error);
    return { ok: true, data: true };
  } catch (error) {
    return fail(error);
  }
}

/** Sign out of Supabase Auth (clears SDK-managed session storage). */
export async function signOut(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch {
    // Offline — local profile is still cleared by the caller.
  }
}
