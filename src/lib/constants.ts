export interface Option {
  value: string;
  label: string;
}

/** Primary fitness goals (`jo`). */
export const GOALS: Option[] = [
  { value: 'weight_loss', label: 'Weight Loss (Cut)' },
  { value: 'hypertrophy', label: 'Muscle Gain (Hypertrophy)' },
  { value: 'strength', label: 'Strength Training' },
  { value: 'endurance', label: 'Endurance / Cardio' },
  { value: 'mobility', label: 'Flexibility / Mobility' },
  { value: 'general', label: 'General Health' },
];

/** Experience levels (`Rl`). */
export const LEVELS: Option[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

/** Gender options (`Ml`). */
export const GENDERS: Option[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'prefer_not', label: 'Prefer not to say' },
];

/** Weekly split options (`Fr`). */
export const SPLITS: Option[] = [
  { value: 'ppl', label: 'Push / Pull / Legs' },
  { value: 'upper_lower', label: 'Upper / Lower' },
  { value: 'bro', label: 'Body Part Split (Bro Split)' },
  { value: 'full_body', label: 'Full Body' },
  { value: 'custom', label: 'Custom / Mixed' },
];

/** Session focus options. */
export const SESSION_FOCUS: Option[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Hypertrophy' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'power', label: 'Power' },
  { value: 'conditioning', label: 'Conditioning' },
];

/** Training frequency options. */
export const FREQUENCIES: Option[] = [
  { value: '3', label: '3 days/week' },
  { value: '4', label: '4 days/week' },
  { value: '5', label: '5 days/week' },
  { value: '6', label: '6 days/week' },
];

/** Equipment options. */
export const EQUIPMENT: Option[] = [
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'machines', label: 'Machines' },
  { value: 'full_gym', label: 'Full Gym' },
];

/** Meal types for the nutrition log. */
export const MEAL_TYPES: Option[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

/** Activity levels with TDEE multipliers. */
export const ACTIVITY_LEVELS: { value: number; label: string }[] = [
  { value: 1.2, label: 'Sedentary' },
  { value: 1.375, label: 'Light' },
  { value: 1.55, label: 'Moderate' },
  { value: 1.725, label: 'Active' },
  { value: 1.9, label: 'Athlete' },
];

export type LangCode = 'en' | 'hu' | 'ar' | 'fr' | 'es' | 'ru';

export const LANGUAGES: { value: LangCode; label: string; rtl?: boolean }[] = [
  { value: 'en', label: 'English' },
  { value: 'hu', label: 'Magyar' },
  { value: 'ar', label: 'العربية', rtl: true },
  { value: 'fr', label: 'Français' },
  { value: 'es', label: 'Español' },
  { value: 'ru', label: 'Русский' },
];

export const optionLabel = (options: Option[], value: string): string =>
  options.find((o) => o.value === value)?.label ?? value;

/** Allowlisted post-login app tabs. */
export const TAB_IDS = [
  'dashboard',
  'workout',
  'workouts',
  'nutrition',
  'coach',
  'profile',
  'settings',
] as const;

/** Legal pages in public/ — replace the placeholder copy before public launch. */
export const LEGAL_LINKS = {
  terms: '/terms.html',
  privacy: '/privacy.html',
} as const;
