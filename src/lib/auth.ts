import { TAB_IDS } from './constants';
import type { TabId } from '../types';

/** Normalize user-typed email: trim surrounding whitespace and lowercase. */
export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validate normalized email without rejecting password-manager values. */
export function isValidEmail(raw: string): boolean {
  const normalized = normalizeEmail(raw);
  if (!normalized || normalized.length > 254 || /\s/.test(normalized)) return false;
  return EMAIL_RE.test(normalized);
}

export type AuthErrorKind =
  | 'invalid_credentials'
  | 'rate_limited'
  | 'unverified_email'
  | 'network'
  | 'oauth_cancelled'
  | 'oauth_unavailable'
  | 'weak_password'
  | 'generic';

export interface AuthFailure {
  kind: AuthErrorKind;
  /** Seconds to wait before retrying, when the provider reports a cooldown. */
  retryAfter?: number;
}

function retrySecondsFromText(text: string): number | undefined {
  const match = text.match(/(\d+)\s*(?:seconds?|secs?|s)\b/i);
  if (!match) return undefined;
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 300) : undefined;
}

/**
 * Map SDK/network errors to safe, generic error kinds.
 * Never returns or logs raw provider messages, which can contain tokens or user enumeration details.
 */
export function classifyAuthError(error: unknown): AuthFailure {
  if (!error || typeof error !== 'object') return { kind: 'generic' };
  const e = error as { status?: number; code?: string; message?: string; name?: string };
  const status = typeof e.status === 'number' ? e.status : undefined;
  const code = typeof e.code === 'string' ? e.code.toLowerCase() : '';
  const text = typeof e.message === 'string' ? e.message : '';
  const lower = text.toLowerCase();

  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  if (status === 429 || lower.includes('rate limit') || lower.includes('too many requests') ||
      lower.includes('security purposes') || code === 'over_request_rate_limit' ||
      code === 'over_email_send_rate_limit' || code === 'over_sms_send_rate_limit') {
    return { kind: 'rate_limited', retryAfter: retrySecondsFromText(text) };
  }
  if (code === 'email_not_confirmed' || lower.includes('email not confirmed') ||
      lower.includes('confirm your email')) {
    return { kind: 'unverified_email' };
  }
  if (code === 'invalid_credentials' || lower.includes('invalid login credentials') ||
      lower.includes('invalid credentials') || lower.includes('invalid email or password')) {
    return { kind: 'invalid_credentials' };
  }
  if (code === 'weak_password' || lower.includes('weak password') ||
      lower.includes('password should be at least')) {
    return { kind: 'weak_password' };
  }
  if (code === 'user_aborted' || code === 'access_denied' || lower.includes('popup closed') ||
      lower.includes('cancelled') || lower.includes('canceled')) {
    return { kind: 'oauth_cancelled' };
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider') ||
      lower.includes('not configured')) {
    return { kind: 'oauth_unavailable' };
  }
  if (offline || lower.includes('failed to fetch') || lower.includes('network') ||
      lower.includes('timeout') || lower.includes('timed out') || e.name === 'AbortError' ||
      status === 408 || status === 502 || status === 503 || status === 504) {
    return { kind: 'network' };
  }
  return { kind: 'generic' };
}

/**
 * Resolve a post-auth redirect to a relative, allowlisted app tab.
 * Blocks external URLs, protocol-relative URLs (//evil.com), backslash tricks,
 * control characters, and unknown paths.
 */
export function safeRedirect(
  raw: string | null | undefined,
  allowed: readonly string[] = TAB_IDS,
): TabId {
  const fallback: TabId = 'dashboard';
  if (!raw || typeof raw !== 'string') return fallback;
  const value = raw.trim();
  if (!value || value.length > 2048) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(value) || /\s/.test(value)) return fallback;

  let path = value.startsWith('#') ? value.slice(1) : value;
  if (!path.startsWith('/')) {
    return resolveAllowedSegment(path, allowed, fallback);
  }
  if (path.startsWith('//')) return fallback;

  let parsed: URL;
  try {
    // Fixed synthetic origin ensures only relative paths are accepted.
    parsed = new URL(path, 'https://titan.local');
  } catch {
    return fallback;
  }
  if (parsed.origin !== 'https://titan.local') return fallback;
  const segment = parsed.pathname.split('/').filter(Boolean)[0];
  return resolveAllowedSegment(segment, allowed, fallback);
}

/** Legacy tab aliases kept so old links keep working after screens are merged. */
const TAB_ALIASES: Record<string, string> = {
  profile: 'settings',
};

function resolveAllowedSegment(
  segment: string | undefined,
  allowed: readonly string[],
  fallback: TabId,
): TabId {
  if (!segment) return fallback;
  const canonical = TAB_ALIASES[segment] ?? segment;
  return (allowed as readonly string[]).includes(canonical) ? (canonical as TabId) : fallback;
}

export type SimpleLocation = Pick<Location, 'pathname' | 'hash' | 'search'>;

/** Detect the login route so an authenticated user can be redirected away without loops. */
export function isLoginRoute(location: SimpleLocation): boolean {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const hash = (location.hash || '').replace(/^#/, '').replace(/\/+$/, '');
  const view = new URLSearchParams(location.search).get('view');
  return path === '/login' || hash === '/login' || view === 'login';
}

/** Remove login-route markers in-place using replaceState (no history stack growth, no loop). */
export function removeLoginRoute(): void {
  if (typeof window === 'undefined' || !isLoginRoute(window.location)) return;
  const url = new URL(window.location.href);
  if (url.pathname.replace(/\/+$/, '') === '/login') url.pathname = '/';
  if ((url.hash || '').replace(/^#/, '').replace(/\/+$/, '') === '/login') url.hash = '';
  const params = new URLSearchParams(url.search);
  params.delete('view');
  params.delete('redirect');
  params.delete('next');
  url.search = params.toString();
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

/** Read the requested post-login tab from query string or hash. */
export function getRequestedRedirect(location?: SimpleLocation): TabId {
  const loc = location ?? (typeof window !== 'undefined' ? window.location : { pathname: '/', hash: '', search: '' });
  const params = new URLSearchParams(loc.search);
  return safeRedirect(params.get('redirect') ?? params.get('next') ?? loc.hash);
}

/** Same-origin, allowlisted redirect URL for OAuth, confirmation, and recovery links. */
export function getAuthRedirectUrl(): string {
  if (typeof window === 'undefined') return '/';
  const tab = getRequestedRedirect();
  return `${window.location.origin}${tab === 'dashboard' ? '/' : `/${tab}`}`;
}

/** Read a callback error left in the URL by a cancelled or failed OAuth flow. */
export function getAuthCallbackError(location?: SimpleLocation): AuthFailure | null {
  const loc = location ?? (typeof window !== 'undefined' ? window.location : { pathname: '/', hash: '', search: '' });
  const hashQuery = (loc.hash || '').replace(/^#/, '');
  const params = new URLSearchParams(loc.search);
  const hashParams = new URLSearchParams(hashQuery);
  const code = params.get('error') || hashParams.get('error') || params.get('error_code') || hashParams.get('error_code');
  if (!code) return null;
  const normalized = code.toLowerCase();
  if (normalized === 'access_denied' || normalized === 'user_aborted') return { kind: 'oauth_cancelled' };
  if (normalized.includes('provider') || normalized.includes('unsupported') || normalized.includes('not_enabled')) {
    return { kind: 'oauth_unavailable' };
  }
  return { kind: 'generic' };
}

/** Strip OAuth callback parameters from the visible URL without touching SDK session state. */
export function clearAuthCallbackParams(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const strip = (params: URLSearchParams) => {
    ['error', 'error_code', 'error_description', 'state', 'provider'].forEach((key) => params.delete(key));
  };
  strip(url.searchParams);
  if (url.hash.startsWith('#')) {
    const hashParams = new URLSearchParams(url.hash.slice(1));
    strip(hashParams);
    const remaining = hashParams.toString();
    url.hash = remaining ? `#${remaining}` : '';
  }
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}
