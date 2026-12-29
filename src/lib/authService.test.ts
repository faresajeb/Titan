import { beforeEach, describe, expect, it, vi } from 'vitest';

const { signInWithOAuthMock } = vi.hoisted(() => ({ signInWithOAuthMock: vi.fn() }));

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  supabaseUrl: 'https://project.supabase.co',
  supabaseAnonKey: 'public-anon-key',
  setRememberSession: vi.fn(),
  supabase: { auth: { signInWithOAuth: signInWithOAuthMock } },
}));

import { getOAuthProviderAvailability, signInWithOAuth } from './authService';

const mockSettings = (external: Record<string, boolean>) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ external }),
  }));
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('OAuth provider availability guard', () => {
  it('reads google/apple flags from the public Supabase settings endpoint', async () => {
    mockSettings({ google: true, apple: false });
    expect(await getOAuthProviderAvailability()).toEqual({ google: true, apple: false });
    expect(fetch).toHaveBeenCalledWith(
      'https://project.supabase.co/auth/v1/settings',
      expect.objectContaining({ headers: { apikey: 'public-anon-key' } }),
    );
  });

  it('does not redirect to Supabase when the provider is disabled', async () => {
    mockSettings({ google: false, apple: false });
    const result = await signInWithOAuth('google');
    expect(result).toEqual({ ok: false, error: { kind: 'oauth_unavailable' } });
    expect(signInWithOAuthMock).not.toHaveBeenCalled();
  });

  it('starts the SDK OAuth flow when the provider is enabled', async () => {
    mockSettings({ google: true, apple: true });
    signInWithOAuthMock.mockResolvedValueOnce({ data: { url: 'https://accounts.google.com' }, error: null });
    const result = await signInWithOAuth('apple');
    expect(result).toEqual({ ok: true, data: true });
    expect(signInWithOAuthMock).toHaveBeenCalledWith({
      provider: 'apple',
      options: { redirectTo: expect.stringMatching(/^https?:\/\//) },
    });
  });

  it('fails gracefully when settings cannot be read', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await getOAuthProviderAvailability()).toBeNull();
  });
});
