import { EXERCISE_CATALOG_DATA } from './exerciseCatalogData';
import { exerciseImageUrl } from './exerciseMedia';

export type MuscleGroupId = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'abs' | 'cardio';

export interface MuscleGroup {
  id: MuscleGroupId;
  label: string;
}

export const MUSCLE_GROUPS: readonly MuscleGroup[] = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'legs', label: 'Legs' },
  { id: 'abs', label: 'Abs' },
  { id: 'cardio', label: 'Cardio' },
];

export const MUSCLE_GROUP_LABELS: Record<MuscleGroupId, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  legs: 'Legs',
  abs: 'Abs',
  cardio: 'Cardio',
};

const EQUIPMENT_LABELS: Record<string, string> = {
  'body only': 'Bodyweight',
  'e-z curl bar': 'E-Z Curl Bar',
  dumbbell: 'Dumbbell',
  barbell: 'Barbell',
  cable: 'Cable',
  machine: 'Machine',
  kettlebells: 'Kettlebells',
  bands: 'Bands',
  'medicine ball': 'Medicine Ball',
  'exercise ball': 'Exercise Ball',
  'foam roll': 'Foam Roll',
  other: 'Other',
};

export const formatEquipment = (equipment: string): string => {
  const key = equipment.trim().toLowerCase();
  if (!key) return 'Any equipment';
  return (
    EQUIPMENT_LABELS[key] ??
    key
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );
};

export const humanizeMuscle = (muscle: string): string =>
  muscle
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export interface CatalogExercise {
  id: string;
  name: string;
  group: MuscleGroupId;
  muscles: string[];
  equipment: string;
  image: string;
}

export const EXERCISE_CATALOG: readonly CatalogExercise[] = EXERCISE_CATALOG_DATA.map(
  ([id, name, group, muscles, equipment]) => ({
    id,
    name,
    group: group as MuscleGroupId,
    muscles: muscles ? muscles.split(',').filter(Boolean) : [],
    equipment,
    image: exerciseImageUrl(id, 0),
  }),
);

/**
 * Filter the catalog for the picker.
 * - Empty search: exercises in the selected muscle group (or all when `group === 'all'`).
 * - Non-empty search: searches the whole library so a term is never hidden by the active tab.
 */
export function filterCatalog(group: MuscleGroupId | 'all', query: string): readonly CatalogExercise[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return group === 'all' ? EXERCISE_CATALOG : EXERCISE_CATALOG.filter((exercise) => exercise.group === group);
  }
  const terms = q.split(/\s+/).filter(Boolean);
  return EXERCISE_CATALOG.filter((exercise) => {
    const haystack = [
      exercise.name,
      exercise.muscles.join(' '),
      exercise.equipment,
      MUSCLE_GROUP_LABELS[exercise.group],
    ]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
