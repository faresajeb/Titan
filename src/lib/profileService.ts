import { supabase } from './supabase';
import type { Profile } from '../types';

const DEFAULT_PROFILE: Profile = {
  name: 'Athlete',
  age: 25,
  height: '',
  weight: '',
  level: 'beginner',
  gender: 'male',
};

const numericOrNull = (raw: string | number | undefined | null): number | null => {
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.round(n) : null;
};

/** Coerce app profile values to the types stored in the `profiles` table. */
export function profileFields(profile: Profile) {
  return {
    name: (profile.name || DEFAULT_PROFILE.name).trim() || DEFAULT_PROFILE.name,
    age: Number(profile.age) || DEFAULT_PROFILE.age,
    height: numericOrNull(profile.height),
    weight: numericOrNull(profile.weight),
    gender: profile.gender || DEFAULT_PROFILE.gender,
    level: profile.level || DEFAULT_PROFILE.level,
    genetics: profile.geneticAdvantages ?? '',
  };
}

/**
 * Ensure the authenticated user's UID exists in `profiles`.
 * `workouts.user_id` and `workout_sessions.user_id` reference `profiles.id`,
 * so without this row every save fails with a foreign-key violation.
 */
export async function ensureProfileRow(authUid: string, profile?: Profile | null): Promise<void> {
  if (!authUid) return;
  const base = profile && !profile.isGuest ? profile : DEFAULT_PROFILE;
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: authUid, ...profileFields(base) }, { onConflict: 'id' });
  if (error) throw error;
}
