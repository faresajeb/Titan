import { describe, expect, it, vi, beforeEach } from 'vitest';

const upsert = vi.fn(() => Promise.resolve({ error: null }));
vi.mock('./supabase', () => ({
  supabase: { from: vi.fn(() => ({ upsert })) },
}));

import { ensureProfileRow, profileFields } from './profileService';

beforeEach(() => {
  upsert.mockClear();
});

describe('ensureProfileRow', () => {
  it('upserts the auth UID as the profile PK with numeric height/weight', async () => {
    await ensureProfileRow('auth-uid-1', {
      name: 'Fares',
      age: 22,
      height: '186',
      weight: '95',
      level: 'intermediate',
      gender: 'male',
      geneticAdvantages: 'fast recovery',
      isGuest: false,
    });
    expect(upsert).toHaveBeenCalledWith(
      {
        id: 'auth-uid-1',
        name: 'Fares',
        age: 22,
        height: 186,
        weight: 95,
        gender: 'male',
        level: 'intermediate',
        genetics: 'fast recovery',
      },
      { onConflict: 'id' },
    );
  });

  it('uses safe defaults when a guest profile is present', async () => {
    await ensureProfileRow('auth-uid-2', {
      name: 'Guest',
      age: 22,
      height: '',
      weight: '',
      level: 'beginner',
      gender: 'male',
      isGuest: true,
    });
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'auth-uid-2', name: 'Athlete', height: null, weight: null }),
      { onConflict: 'id' },
    );
  });

  it('skips the write without an auth UID', async () => {
    await ensureProfileRow('', null);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('leaves invalid numeric inputs as null', () => {
    expect(profileFields({ name: '  ', age: 0, height: 'unknown', weight: '', level: '', gender: '' })).toEqual({
      name: 'Athlete',
      age: 25,
      height: null,
      weight: null,
      gender: 'male',
      level: 'beginner',
      genetics: '',
    });
  });
});
