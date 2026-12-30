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

/** Weekly split options (context-aware by goal). */
export const SPLITS: Option[] = [
  { value: 'auto', label: 'Auto (Let AI Decide)' },
  { value: 'ppl', label: 'Push / Pull / Legs' },
  { value: 'upper_lower', label: 'Upper / Lower' },
  { value: 'bro', label: 'Body Part Split (Bro Split)' },
  { value: 'full_body', label: 'Full Body' },
  { value: 'custom', label: 'Custom / Mixed' },
  { value: 'zone2_intervals', label: 'Zone 2 / Base + Intervals' },
  { value: 'full_body_circuit', label: 'Full Body (Circuit)' },
  { value: 'run_cross_train', label: 'Run / Cross-Train' },
  { value: 'full_body_flow', label: 'Full Body Flow' },
  { value: 'upper_lower_mobility', label: 'Upper / Lower Mobility' },
  { value: 'joint_focused', label: 'Joint-Focused (Hips / Shoulders / Spine)' },
  { value: 'daily_short', label: 'Daily Short Routine' },
  { value: 'balanced_strength_cardio', label: 'Balanced (Strength + Cardio)' },
];

/** Session focus options (context-aware by goal). */
export const SESSION_FOCUS: Option[] = [
  { value: 'auto', label: 'Auto (Match Goal)' },
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Hypertrophy' },
  { value: 'power', label: 'Power' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'conditioning', label: 'Conditioning' },
  { value: 'aerobic_base', label: 'Aerobic Base' },
  { value: 'hiit_intervals', label: 'HIIT / Intervals' },
  { value: 'muscular_endurance', label: 'Muscular Endurance' },
  { value: 'active_mobility', label: 'Active Mobility' },
  { value: 'passive_stretching', label: 'Passive Stretching' },
  { value: 'recovery_restoration', label: 'Recovery / Restoration' },
  { value: 'joint_health', label: 'Joint Health' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'recovery', label: 'Recovery' },
];

/** Training frequency options. */
export const FREQUENCIES: Option[] = [
  { value: '1', label: '1 day/week' },
  { value: '2', label: '2 days/week' },
  { value: '3', label: '3 days/week' },
  { value: '4', label: '4 days/week' },
  { value: '5', label: '5 days/week' },
  { value: '6', label: '6 days/week' },
  { value: '7', label: '7 days/week' },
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

type GoalGroup = 'strength' | 'endurance' | 'mobility' | 'general';
type GoalId = (typeof GOALS)[number]['value'];

const GOAL_GROUP: Record<string, GoalGroup> = {
  hypertrophy: 'strength',
  weight_loss: 'strength',
  strength: 'strength',
  endurance: 'endurance',
  mobility: 'mobility',
  general: 'general',
};

export const goalGroup = (goal: string): GoalGroup => GOAL_GROUP[goal] ?? 'general';

const SPLIT_VALUES: Record<GoalGroup, readonly string[]> = {
  strength: ['auto', 'ppl', 'upper_lower', 'bro', 'full_body', 'custom'],
  endurance: ['auto', 'zone2_intervals', 'full_body_circuit', 'run_cross_train', 'custom'],
  mobility: ['auto', 'full_body_flow', 'upper_lower_mobility', 'joint_focused', 'daily_short'],
  general: ['auto', 'full_body', 'upper_lower', 'balanced_strength_cardio', 'custom'],
};

const FOCUS_VALUES: Record<GoalGroup, readonly string[]> = {
  strength: ['auto', 'strength', 'hypertrophy', 'power', 'endurance', 'conditioning'],
  endurance: ['auto', 'aerobic_base', 'hiit_intervals', 'muscular_endurance', 'conditioning'],
  mobility: ['auto', 'active_mobility', 'passive_stretching', 'recovery_restoration', 'joint_health'],
  general: ['auto', 'balanced', 'strength', 'endurance', 'conditioning', 'recovery'],
};

const pick = (all: Option[], allowed: readonly string[]): Option[] =>
  allowed.map((value) => all.find((o) => o.value === value)).filter((o): o is Option => Boolean(o));

export const splitsForGoal = (goal: GoalId | string): Option[] => pick(SPLITS, SPLIT_VALUES[goalGroup(goal)]);
export const focusesForGoal = (goal: GoalId | string): Option[] => pick(SESSION_FOCUS, FOCUS_VALUES[goalGroup(goal)]);

export const isGoalGroup = (goal: string, group: GoalGroup): boolean => goalGroup(goal) === group;

export const splitHint = (split: string, frequency: number): string | null => {
  if (split === 'ppl' && ![3, 6].includes(frequency)) {
    return 'PPL works best at 3 or 6 days/week. Consider Upper / Lower for 4 days.';
  }
  if (split === 'bro' && frequency < 4) {
    return 'Bro splits usually require 4–5+ days/week. Consider Full Body or Upper / Lower.';
  }
  if (split === 'upper_lower' && frequency <= 3) {
    return 'Consider Full Body for 3 days/week or fewer.';
  }
  return null;
};

export const DURATION_PRESETS = [30, 45, 60, 90] as const;
export const MIN_DURATION = 15;
export const MAX_DURATION = 120;
export const DURATION_STEP = 5;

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
