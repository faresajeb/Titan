import { GoogleGenAI, Type } from '@google/genai';
import type { ChatMessage, WorkoutPlan } from '../types';
import { foodMacroFallback } from './calculators';
import { optionLabel, LEVELS, splitsForGoal, focusesForGoal } from './constants';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const MODEL = 'gemini-2.5-flash';

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI | null {
  if (!GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  return client;
}

export interface GenerateParams {
  goal: string;
  split: string;
  focus: string;
  experience: string;
  frequency: string;
  duration: string;
  equipment: string;
  language: string;
  injuries?: string;
}

/** Structured JSON schema for generated workouts (`Ej`). */
const WORKOUT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    durationMinutes: { type: Type.NUMBER },
    difficulty: { type: Type.STRING },
    exercises: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          sets: { type: Type.NUMBER },
          reps: { type: Type.STRING },
          rest: { type: Type.STRING },
          notes: { type: Type.STRING },
        },
        required: ['name', 'sets', 'reps'],
      },
    },
    warmup: { type: Type.ARRAY, items: { type: Type.STRING } },
    cooldown: { type: Type.ARRAY, items: { type: Type.STRING } },
    weeklySchedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { day: { type: Type.STRING }, focus: { type: Type.STRING } },
        required: ['day', 'focus'],
      },
    },
  },
  required: ['title', 'durationMinutes', 'difficulty', 'exercises'],
};

/** `Aj` — food macro analysis schema. */
const FOOD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    foodName: { type: Type.STRING },
    calories: { type: Type.NUMBER },
    protein: { type: Type.NUMBER },
    carbs: { type: Type.NUMBER },
    fats: { type: Type.NUMBER },
  },
  required: ['foodName', 'calories', 'protein', 'carbs', 'fats'],
};

function describeSelection(
  value: string,
  options: { value: string; label: string }[],
  autoMeaning: string,
): string {
  if (!value || value === 'auto') return `Auto (${autoMeaning})`;
  return optionLabel(options, value);
}

/** Generate a workout / weekly plan (`Tj`). Falls back to a local plan on error. */
export async function generateWorkout(params: GenerateParams): Promise<WorkoutPlan> {
  const ai = getClient();
  if (!ai) return localWorkout(params);

  const goalLabel = optionLabel(
    [
      { value: 'weight_loss', label: 'Weight Loss (Cut)' },
      { value: 'hypertrophy', label: 'Muscle Gain (Hypertrophy)' },
      { value: 'strength', label: 'Strength Training' },
      { value: 'endurance', label: 'Endurance / Cardio' },
      { value: 'mobility', label: 'Flexibility / Mobility' },
      { value: 'general', label: 'General Health' },
    ],
    params.goal,
  );
  const splitText = describeSelection(params.split, splitsForGoal(params.goal), 'choose the best split for this goal and schedule');
  const focusText = describeSelection(params.focus, focusesForGoal(params.goal), 'match the primary goal');
  const injuries = params.injuries?.trim();

  const prompt =
    `Create a detailed workout plan. Reply in language code "${params.language}".\n` +
    `Primary goal: ${goalLabel}\n` +
    `Weekly split: ${splitText}\n` +
    `Session focus: ${focusText}\n` +
    `Experience: ${optionLabel(LEVELS, params.experience)}\n` +
    `Frequency: ${params.frequency} days/week\n` +
    `Duration: ${params.duration} minutes\n` +
    `Equipment: ${optionLabel(
      [
        { value: 'bodyweight', label: 'Bodyweight' },
        { value: 'dumbbells', label: 'Dumbbells' },
        { value: 'barbell', label: 'Barbell' },
        { value: 'machines', label: 'Machines' },
        { value: 'full_gym', label: 'Full Gym' },
      ],
      params.equipment,
    )}\n` +
    (injuries ? `Injuries / limitations to respect: ${injuries}\n` : '') +
    `Provide title, durationMinutes, difficulty, a list of exercises (name, sets, reps), a warmup list, ` +
    `a cooldown list, and a weeklySchedule array of {day, focus}. ` +
    `Respect the primary goal, available equipment, injuries/limitations, and selected schedule. Do not contradict them.`;

  try {
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: WORKOUT_SCHEMA as never,
      },
    });
    const text = res.text;
    if (!text) return localWorkout(params);
    const parsed = JSON.parse(text) as WorkoutPlan;
    if (!parsed?.exercises?.length) return localWorkout(params);
    return parsed;
  } catch {
    return localWorkout(params);
  }
}

/** Analyze a food item into macros (`Cj`). Falls back to a local heuristic. */
export async function analyzeFood(
  foodName: string,
): Promise<{ foodName: string; calories: number; protein: number; carbs: number; fats: number }> {
  const ai = getClient();
  if (!ai) return foodMacroFallback(foodName);

  try {
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: `Estimate the nutrition for this food/serving: "${foodName}". Return realistic macros.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: FOOD_SCHEMA as never,
      },
    });
    const text = res.text;
    if (!text) return foodMacroFallback(foodName);
    const parsed = JSON.parse(text);
    return {
      foodName: parsed.foodName || foodName,
      calories: Number(parsed.calories) || 0,
      protein: Number(parsed.protein) || 0,
      carbs: Number(parsed.carbs) || 0,
      fats: Number(parsed.fats) || 0,
    };
  } catch {
    return foodMacroFallback(foodName);
  }
}

const COACH_SYSTEM =
  'You are Titan, an elite fitness and nutrition coach. Be motivating, concise, and practical. ' +
  'Give evidence-based advice on training, nutrition, and recovery.';

/** Coach chat reply (`kj`) using accumulated history. */
export async function coachReply(history: ChatMessage[]): Promise<string> {
  const ai = getClient();
  if (!ai) {
    return "I'm offline right now (no AI key configured). Stay consistent with your training and nutrition — you've got this!";
  }

  try {
    const contents = history.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));
    const res = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: { systemInstruction: COACH_SYSTEM },
    });
    return res.text || 'I could not generate a reply. Please try again.';
  } catch {
    return 'Sorry, I had trouble responding. Please try again.';
  }
}

/** Local deterministic workout generator used as an offline fallback. */
function localWorkout(params: GenerateParams): WorkoutPlan {
  const duration = parseInt(params.duration, 10) || 45;
  const base: Record<string, { name: string; sets: number; reps: string }[]> = {
    strength: [
      { name: 'Back Squat', sets: 5, reps: '5' },
      { name: 'Bench Press', sets: 5, reps: '5' },
      { name: 'Deadlift', sets: 3, reps: '5' },
      { name: 'Overhead Press', sets: 4, reps: '6' },
    ],
    hypertrophy: [
      { name: 'Dumbbell Bench Press', sets: 4, reps: '8-12' },
      { name: 'Lat Pulldown', sets: 4, reps: '8-12' },
      { name: 'Leg Press', sets: 4, reps: '10-15' },
      { name: 'Bicep Curl', sets: 3, reps: '12-15' },
      { name: 'Lateral Raise', sets: 3, reps: '12-15' },
    ],
    endurance: [
      { name: 'Treadmill Run', sets: 1, reps: '20 min' },
      { name: 'Rowing Machine', sets: 3, reps: '3 min' },
      { name: 'Jump Rope', sets: 3, reps: '2 min' },
    ],
    general: [
      { name: 'Goblet Squat', sets: 3, reps: '10-12' },
      { name: 'Push-ups', sets: 3, reps: '10-15' },
      { name: 'Dumbbell Row', sets: 3, reps: '10-12' },
      { name: 'Plank', sets: 3, reps: '45 sec' },
    ],
  };
  const key = ['strength', 'hypertrophy', 'endurance'].includes(params.focus) ? params.focus : 'general';
  const exercises = base[key].map((e) => ({ ...e, rest: '60-90s' }));

  return {
    title: `${params.focus || 'General'} Session`,
    durationMinutes: duration,
    difficulty: optionLabel(LEVELS, params.experience),
    exercises,
    warmup: ['5 min light cardio', 'Dynamic stretching', 'Joint mobility drills'],
    cooldown: ['5 min walking', 'Static stretching', 'Deep breathing'],
    weeklySchedule: [
      { day: 'Mon', focus: 'Push' },
      { day: 'Wed', focus: 'Pull' },
      { day: 'Fri', focus: 'Legs' },
      { day: 'Sat', focus: 'Conditioning' },
    ],
  };
}
