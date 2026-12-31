import { EXERCISE_MEDIA_DB } from './exerciseMediaData';

export interface ExerciseMedia {
  id: string;
  name: string;
  /** Start and end position photos (alternated in the UI to preview the movement). */
  frames: [string, string];
}

export const EXERCISE_IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

/** Reference photo URL for an exercise id from free-exercise-db (frame 0 = start, 1 = end). */
export const exerciseImageUrl = (id: string, frame: 0 | 1 = 0): string =>
  `${EXERCISE_IMAGE_BASE}/${id}/${frame}.jpg`;

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const STOP_WORDS = new Set(['a', 'an', 'the', 'with', 'on', 'to', 'for', 'of', 'and', 'in', 'at', 'using', 'from']);

const tokenize = (value: string): string[] =>
  normalize(value)
    .split(' ')
    .filter((token) => token && !STOP_WORDS.has(token));

/**
 * Common names (AI output, fallback generator, user abbreviations) mapped to
 * the closest entry in free-exercise-db.
 */
const ALIASES: Record<string, string> = {
  'bench press': 'Barbell_Bench_Press_-_Medium_Grip',
  'barbell bench press': 'Barbell_Bench_Press_-_Medium_Grip',
  'flat bench press': 'Barbell_Bench_Press_-_Medium_Grip',
  'back squat': 'Barbell_Squat',
  'barbell back squat': 'Barbell_Squat',
  squat: 'Barbell_Squat',
  'overhead press': 'Standing_Military_Press',
  'barbell overhead press': 'Standing_Military_Press',
  'military press': 'Standing_Military_Press',
  deadlift: 'Barbell_Deadlift',
  'conventional deadlift': 'Barbell_Deadlift',
  'lat pulldown': 'Wide-Grip_Lat_Pulldown',
  'pull ups': 'Pullups',
  'pull ups lat pulldown': 'Pullups',
  'pull up': 'Pullups',
  pullups: 'Pullups',
  pullup: 'Pullups',
  'push up': 'Pushups',
  'push ups': 'Pushups',
  pushup: 'Pushups',
  pushups: 'Pushups',
  'bicep curl': 'Dumbbell_Bicep_Curl',
  'biceps curl': 'Dumbbell_Bicep_Curl',
  'dumbbell curl': 'Dumbbell_Bicep_Curl',
  'dumbbell row': 'One-Arm_Dumbbell_Row',
  'one arm dumbbell row': 'One-Arm_Dumbbell_Row',
  'barbell row': 'Bent_Over_Barbell_Row',
  'bent over row': 'Bent_Over_Barbell_Row',
  'seated cable row': 'Seated_Cable_Rows',
  'cable row': 'Seated_Cable_Rows',
  'triceps pushdown': 'Triceps_Pushdown',
  'tricep pushdown': 'Triceps_Pushdown',
  'triceps push down': 'Triceps_Pushdown',
  'lateral raise': 'Side_Lateral_Raise',
  'side lateral raise': 'Side_Lateral_Raise',
  'leg curl': 'Lying_Leg_Curls',
  'hamstring curl': 'Lying_Leg_Curls',
  'calf raise': 'Standing_Calf_Raises',
  'standing calf raise': 'Standing_Calf_Raises',
  'treadmill run': 'Running_Treadmill',
  run: 'Running_Treadmill',
  running: 'Running_Treadmill',
  jogging: 'Jogging_Treadmill',
  'rowing machine': 'Rowing_Stationary',
  rowing: 'Rowing_Stationary',
  'jump rope': 'Rope_Jumping',
  'skipping rope': 'Rope_Jumping',
  'dumbbell bench press': 'Dumbbell_Bench_Press',
  'incline dumbbell press': 'Incline_Dumbbell_Press',
  'incline bench press': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  'dumbbell shoulder press': 'Dumbbell_Shoulder_Press',
  'shoulder press': 'Dumbbell_Shoulder_Press',
  'goblet squat': 'Goblet_Squat',
  'romanian deadlift': 'Romanian_Deadlift',
  rdl: 'Romanian_Deadlift',
  'leg press': 'Leg_Press',
  plank: 'Plank',
  'face pull': 'Face_Pull',
  'face pulls': 'Face_Pull',
  dips: 'Dips_-_Triceps_Version',
  dip: 'Dips_-_Triceps_Version',
  crunch: 'Crunches',
  crunches: 'Crunches',
};

interface IndexEntry {
  id: string;
  name: string;
  norm: string;
  tokens: Set<string>;
}

let index: IndexEntry[] | null = null;
let byId: Map<string, IndexEntry> | null = null;

function getIndex(): IndexEntry[] {
  if (!index) {
    index = EXERCISE_MEDIA_DB.map(([id, name]) => ({
      id,
      name,
      norm: normalize(name),
      tokens: new Set(tokenize(name)),
    }));
    byId = new Map(index.map((entry) => [entry.id, entry]));
  }
  return index;
}

function bestTokenMatch(tokens: string[]): IndexEntry | null {
  const query = new Set(tokens);
  if (!query.size) return null;
  let best: IndexEntry | null = null;
  let bestScore = 0;
  for (const entry of getIndex()) {
    let shared = 0;
    for (const token of query) {
      if (entry.tokens.has(token)) shared += 1;
    }
    if (!shared) continue;
    // Dice coefficient plus a bonus for covering every query token.
    const score = (2 * shared) / (query.size + entry.tokens.size) + (shared === query.size ? 0.1 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return bestScore >= 0.4 ? best : null;
}

/** Resolve an exercise name to reference photos, or null when no close match exists. */
export function findExerciseMedia(name: string): ExerciseMedia | null {
  if (!name) return null;
  const norm = normalize(name);
  if (!norm) return null;
  getIndex();

  const aliasId = ALIASES[norm];
  const alias = aliasId ? byId?.get(aliasId) : undefined;
  const exact = alias ?? index?.find((entry) => entry.norm === norm);
  const match = exact ?? bestTokenMatch(tokenize(name));
  if (!match) return null;

  return {
    id: match.id,
    name: match.name,
    frames: [exerciseImageUrl(match.id, 0), exerciseImageUrl(match.id, 1)],
  };
}
