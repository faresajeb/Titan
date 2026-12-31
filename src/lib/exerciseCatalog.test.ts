import { describe, expect, it } from 'vitest';
import {
  EXERCISE_CATALOG,
  filterCatalog,
  formatEquipment,
  MUSCLE_GROUPS,
} from './exerciseCatalog';

describe('exercise catalog', () => {
  it('contains exercises in every muscle group with valid image URLs', () => {
    for (const group of MUSCLE_GROUPS) {
      const items = EXERCISE_CATALOG.filter((exercise) => exercise.group === group.id);
      expect(items.length, group.id).toBeGreaterThan(0);
    }
    expect(EXERCISE_CATALOG.every((exercise) => exercise.image.endsWith('/0.jpg'))).toBe(true);
    expect(EXERCISE_CATALOG.every((exercise) => exercise.name.trim().length > 0)).toBe(true);
  });

  it('filters by muscle group when there is no search query', () => {
    const chest = filterCatalog('chest', '');
    expect(chest.length).toBeGreaterThan(30);
    expect(chest.every((exercise) => exercise.group === 'chest')).toBe(true);
    expect(chest.some((exercise) => exercise.name === 'Barbell Bench Press - Medium Grip')).toBe(true);

    const legs = filterCatalog('legs', '');
    expect(legs.some((exercise) => exercise.name === 'Barbell Squat')).toBe(true);

    const arms = filterCatalog('arms', '');
    expect(arms.some((exercise) => exercise.name === 'Dumbbell Bicep Curl')).toBe(true);
  });

  it('returns the full library for the all group', () => {
    expect(filterCatalog('all', '')).toHaveLength(EXERCISE_CATALOG.length);
  });

  it('searches the whole library when a query is present', () => {
    const results = filterCatalog('chest', 'barbell squat');
    expect(results.some((exercise) => exercise.name === 'Barbell Squat')).toBe(true);
    expect(
      results.every((exercise) => {
        const haystack = `${exercise.name} ${exercise.muscles.join(' ')} ${exercise.equipment}`.toLowerCase();
        return haystack.includes('barbell') && haystack.includes('squat');
      }),
    ).toBe(true);
  });

  it('matches partial, case-insensitive queries by name, muscle, or equipment', () => {
    const bench = filterCatalog('all', 'BENCH');
    expect(bench.length).toBeGreaterThan(5);
    expect(bench.some((exercise) => exercise.name.includes('Bench Press'))).toBe(true);

    const dumbbellChest = filterCatalog('all', 'dumbbell chest');
    expect(dumbbellChest.length).toBeGreaterThan(0);
    expect(
      dumbbellChest.every(
        (exercise) =>
          exercise.equipment === 'dumbbell' && exercise.muscles.join(' ').includes('chest'),
      ),
    ).toBe(true);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterCatalog('all', 'zzzznotanexercise')).toHaveLength(0);
  });

  it('formats equipment labels for display', () => {
    expect(formatEquipment('body only')).toBe('Bodyweight');
    expect(formatEquipment('e-z curl bar')).toBe('E-Z Curl Bar');
    expect(formatEquipment('medicine ball')).toBe('Medicine Ball');
    expect(formatEquipment('')).toBe('Any equipment');
  });
});
