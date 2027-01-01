import { describe, expect, it } from 'vitest';
import {
  classifyAuthError,
  clearAuthCallbackParams,
  getAuthCallbackError,
  getAuthRedirectUrl,
  getRequestedRedirect,
  isLoginRoute,
  isValidEmail,
  normalizeEmail,
  removeLoginRoute,
  safeRedirect,
} from './auth';

describe('email handling', () => {
  it('trims and lowercases user input once at the boundary', () => {
    expect(normalizeEmail('  Alex@Example.COM  ')).toBe('alex@example.com');
  });

  it('validates common malformed emails without rejecting pasted addresses', () => {
    expect(isValidEmail('  User+Tag@Example.CO  ')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('   ')).toBe(false);
    expect(isValidEmail('no-at-sign')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@example.com')).toBe(false);
    expect(isValidEmail('a@exam ple.com')).toBe(false);
    expect(isValidEmail(`${'a'.repeat(250)}@example.com`)).toBe(false);
  });
});

describe('error classification (no user enumeration or raw message leakage)', () => {
  it('maps invalid credentials to a single generic kind', () => {
    expect(classifyAuthError({ status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' }).kind)
      .toBe('invalid_credentials');
    expect(classifyAuthError({ status: 400, message: 'User not found' }).kind).toBe('generic');
  });

  it('extracts cooldown from 429 responses', () => {
    const result = classifyAuthError({
      status: 429,
      code: 'over_request_rate_limit',
      message: 'Please try again in 45 seconds',
    });
    expect(result.kind).toBe('rate_limited');
    expect(result.retryAfter).toBe(45);
  });

  it('detects unverified email, network failures, and cancelled OAuth', () => {
    expect(classifyAuthError({ code: 'email_not_confirmed' }).kind).toBe('unverified_email');
    expect(classifyAuthError({ message: 'Failed to fetch' }).kind).toBe('network');
    expect(classifyAuthError({ code: 'user_aborted' }).kind).toBe('oauth_cancelled');
    expect(classifyAuthError({ message: 'Provider is not enabled' }).kind).toBe('oauth_unavailable');
    expect(classifyAuthError(null).kind).toBe('generic');
  });
});

describe('safeRedirect', () => {
  it('accepts relative allowlisted tabs', () => {
    expect(safeRedirect('/dashboard')).toBe('dashboard');
    expect(safeRedirect('nutrition')).toBe('nutrition');
    expect(safeRedirect('#/workout')).toBe('workout');
    expect(safeRedirect('/settings?tab=1')).toBe('settings');
  });

  it('rejects open redirects, external URLs, and control/backslash tricks', () => {
    expect(safeRedirect('//evil.com')).toBe('dashboard');
    expect(safeRedirect('https://evil.com')).toBe('dashboard');
    expect(safeRedirect('http://evil.com/dashboard')).toBe('dashboard');
    expect(safeRedirect('/\\evil.com')).toBe('dashboard');
    expect(safeRedirect('javascript:alert(1)')).toBe('dashboard');
    expect(safeRedirect('/admin')).toBe('dashboard');
    expect(safeRedirect('/dashboard\nhttps://evil.com')).toBe('dashboard');
    expect(safeRedirect(null)).toBe('dashboard');
  });
});

describe('login route guard', () => {
  const asLocation = (url: string) => new URL(url, 'https://titan.local');

  it('detects pathname, hash, and query login markers', () => {
    expect(isLoginRoute(asLocation('https://titan.local/login'))).toBe(true);
    expect(isLoginRoute(asLocation('https://titan.local/#/login'))).toBe(true);
    expect(isLoginRoute(asLocation('https://titan.local/?view=login'))).toBe(true);
    expect(isLoginRoute(asLocation('https://titan.local/dashboard'))).toBe(false);
  });

  it('removes login markers via replaceState so sign-in does not loop', () => {
    window.history.replaceState(null, '', '/login?redirect=%2Fnutrition');
    expect(isLoginRoute(window.location)).toBe(true);
    removeLoginRoute();
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('');
    expect(isLoginRoute(window.location)).toBe(false);
    // Idempotent: calling again never recreates the login route.
    removeLoginRoute();
    expect(window.location.pathname).toBe('/');
  });

  it('resolves post-login tab from query or hash while ignoring unsafe values', () => {
    expect(getRequestedRedirect(asLocation('https://titan.local/?redirect=%2Fcoach'))).toBe('coach');
    expect(getRequestedRedirect(asLocation('https://titan.local/?redirect=%2F%2Fevil.com'))).toBe('dashboard');
    // Legacy /profile links resolve to the merged Profile & Settings screen.
    expect(getRequestedRedirect(asLocation('https://titan.local/#/profile'))).toBe('settings');
  });

  it('builds same-origin allowlisted OAuth/email redirect URLs', () => {
    window.history.replaceState(null, '', '/login?redirect=%2Fnutrition');
    expect(getAuthRedirectUrl()).toBe(`${window.location.origin}/nutrition`);

    window.history.replaceState(null, '', '/login?redirect=%2F%2Fevil.com');
    expect(getAuthRedirectUrl()).toBe(`${window.location.origin}/`);

    window.history.replaceState(null, '', '/');
  });

  it('reads and clears OAuth callback errors without keeping tokens in the URL', () => {
    const asLocation = (url: string) => new URL(url, 'https://titan.local');
    expect(getAuthCallbackError(asLocation('https://titan.local/?error=access_denied')))
      .toEqual({ kind: 'oauth_cancelled' });
    expect(getAuthCallbackError(asLocation('https://titan.local/#error=access_denied&error_code=oauth')))
      .toEqual({ kind: 'oauth_cancelled' });
    expect(getAuthCallbackError(asLocation('https://titan.local/?error=provider_not_enabled')))
      .toEqual({ kind: 'oauth_unavailable' });
    expect(getAuthCallbackError(asLocation('https://titan.local/'))).toBeNull();

    window.history.replaceState(null, '', '/login?error=access_denied&error_description=cancelled&redirect=%2Fworkouts');
    clearAuthCallbackParams();
    expect(window.location.search).toBe('?redirect=%2Fworkouts');
    window.history.replaceState(null, '', '/');
  });
});
