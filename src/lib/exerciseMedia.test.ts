import { describe, expect, it } from 'vitest';
import { findExerciseMedia } from './exerciseMedia';

describe('findExerciseMedia', () => {
  it('resolves common generator and AI exercise names', () => {
    const names = [
      'Back Squat',
      'Bench Press',
      'Deadlift',
      'Overhead Press',
      'Dumbbell Bench Press',
      'Lat Pulldown',
      'Leg Press',
      'Bicep Curl',
      'Lateral Raise',
      'Treadmill Run',
      'Rowing Machine',
      'Jump Rope',
      'Goblet Squat',
      'Push-ups',
      'Dumbbell Row',
      'Plank',
      'Incline Dumbbell Press',
      'Triceps Pushdown',
      'Pull-ups / Lat Pulldown',
      'Barbell Row',
      'Seated Cable Row',
      'Face Pulls',
      'Romanian Deadlift',
      'Leg Curl',
      'Calf Raise',
    ];
    for (const name of names) {
      const media = findExerciseMedia(name);
      expect(media, name).not.toBeNull();
      expect(media?.frames[0]).toMatch(/\/0\.jpg$/);
      expect(media?.frames[1]).toMatch(/\/1\.jpg$/);
      expect(media?.id).toBeTruthy();
    }
  });

  it('returns specific known matches', () => {
    expect(findExerciseMedia('Pull-ups / Lat Pulldown')?.id).toBe('Pullups');
    expect(findExerciseMedia('Push-ups')?.id).toBe('Pushups');
    expect(findExerciseMedia('Overhead Press')?.id).toBe('Standing_Military_Press');
    expect(findExerciseMedia('Treadmill Run')?.id).toBe('Running_Treadmill');
    expect(findExerciseMedia('Rowing Machine')?.id).toBe('Rowing_Stationary');
    expect(findExerciseMedia('Jump Rope')?.id).toBe('Rope_Jumping');
    expect(findExerciseMedia('Dumbbell Bench Press')?.id).toBe('Dumbbell_Bench_Press');
  });

  it('builds the reference image URLs from the matched exercise', () => {
    const media = findExerciseMedia('Plank');
    expect(media?.frames).toEqual([
      'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/0.jpg',
      'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/1.jpg',
    ]);
  });

  it('returns null for empty or unrelated names', () => {
    expect(findExerciseMedia('')).toBeNull();
    expect(findExerciseMedia('   ')).toBeNull();
    expect(findExerciseMedia('Zzz unknown movement')).toBeNull();
  });
});
