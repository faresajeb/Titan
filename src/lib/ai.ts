import { GoogleGenAI, Type } from '@google/genai';
import type { ChatMessage, WorkoutPlan } from '../types';
import { foodMacroFallback } from './calculators';
import { EQUIPMENT, GOALS, LEVELS, SESSION_FOCUS, isSingleSession, optionLabel, splitsForGoal } from './constants';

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
  experience: string;
  frequency: string;
  duration: string;
  equipment: string;
  language: string;
  injuries?: string;
  sessionFocus?: string;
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

function goalLabel(goal: string): string {
  return optionLabel(GOALS, goal);
}

function goalLabelForTitle(goal: string): string {
  const map: Record<string, string> = {
    weight_loss: 'Fat Loss',
    hypertrophy: 'Muscle Gain',
    strength: 'Strength',
    endurance: 'Endurance',
    mobility: 'Mobility',
    general: 'General Fitness',
  };
  return map[goal] || 'General';
}

/** Generate a workout / weekly plan (`Tj`). Falls back to a local plan on error. */
export async function generateWorkout(params: GenerateParams): Promise<WorkoutPlan> {
  const ai = getClient();
  if (!ai) return localWorkout(params);

  const splitText = optionLabel(splitsForGoal(params.goal), params.split);
  const focus = params.sessionFocus || 'full_body_plan';
  const single = isSingleSession(focus);
  const focusLabel = optionLabel(SESSION_FOCUS, focus);
  const injuries = params.injuries?.trim();

  const prompt =
    (single
      ? `Create ONE single workout session for a "${focusLabel}" day, to be added to the user's existing weekly routine. ` +
        `Do NOT create a weekly plan. Focus the exercises exclusively on ${focusLabel} muscles/movements.\n`
      : `Create a detailed weekly workout plan using the selected weekly split and frequency.\n`) +
    `Reply in language code "${params.language}".\n` +
    `Primary goal: ${goalLabel(params.goal)}\n` +
    `Experience: ${optionLabel(LEVELS, params.experience)}\n` +
    `Frequency: ${params.frequency} days/week` +
    (single ? ' (overall weekly routine context only — still generate just ONE session)\n' : '\n') +
    `Duration: ${params.duration} minutes\n` +
    `Equipment: ${optionLabel(EQUIPMENT, params.equipment)}\n` +
    (!single ? `Weekly split: ${splitText}\n` : '') +
    (injuries ? `Injuries / limitations to respect: ${injuries}\n` : '') +
    `Provide title, durationMinutes, difficulty, a list of exercises (name, sets, reps), a warmup list, ` +
    `a cooldown list, and a weeklySchedule array of {day, focus}` +
    (single ? ' (return an empty array [] for a single session)' : ' matching the selected split and frequency') +
    `. Respect the primary goal, available equipment, injuries/limitations, and selected schedule. Do not contradict them.`;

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
  const focus = params.sessionFocus || 'full_body_plan';
  const single = isSingleSession(focus);

  if (single) {
    const singleSessions: Record<string, { name: string; sets: number; reps: string }[]> = {
      push: [
        { name: 'Bench Press', sets: 4, reps: '8-12' },
        { name: 'Overhead Press', sets: 3, reps: '8-12' },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12' },
        { name: 'Lateral Raise', sets: 3, reps: '12-15' },
        { name: 'Triceps Pushdown', sets: 3, reps: '12-15' },
      ],
      pull: [
        { name: 'Pull-ups / Lat Pulldown', sets: 4, reps: '8-12' },
        { name: 'Barbell Row', sets: 4, reps: '8-12' },
        { name: 'Seated Cable Row', sets: 3, reps: '10-12' },
        { name: 'Face Pulls', sets: 3, reps: '15' },
        { name: 'Bicep Curl', sets: 3, reps: '12-15' },
      ],
      legs: [
        { name: 'Back Squat', sets: 4, reps: '8-12' },
        { name: 'Romanian Deadlift', sets: 3, reps: '10-12' },
        { name: 'Leg Press', sets: 3, reps: '10-15' },
        { name: 'Leg Curl', sets: 3, reps: '12-15' },
        { name: 'Calf Raise', sets: 3, reps: '15' },
      ],
    };
    const exercises = (singleSessions[focus] ?? singleSessions.push).map((e) => ({ ...e, rest: '60-90s' }));
    const title = `${focus.charAt(0).toUpperCase() + focus.slice(1)} Session`;

    return {
      title,
      durationMinutes: duration,
      difficulty: optionLabel(LEVELS, params.experience),
      exercises,
      warmup: ['5 min light cardio', 'Dynamic stretching', 'Joint mobility drills'],
      cooldown: ['5 min walking', 'Static stretching', 'Deep breathing'],
      weeklySchedule: [],
    };
  }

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
  const key = ['strength', 'hypertrophy', 'endurance'].includes(params.goal) ? params.goal : 'general';
  const exercises = base[key].map((e) => ({ ...e, rest: '60-90s' }));

  return {
    title: `${goalLabelForTitle(params.goal)} Session`,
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
