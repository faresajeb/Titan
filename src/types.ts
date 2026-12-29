export type ThemeName = 'dark' | 'light';

export type TabId =
  | 'dashboard'
  | 'workout'
  | 'workouts'
  | 'nutrition'
  | 'coach'
  | 'profile'
  | 'settings';

export interface Profile {
  name: string;
  age: number;
  height: string;
  weight: string;
  level: string;
  gender: string;
  geneticAdvantages?: string;
  isGuest?: boolean;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest?: string;
  notes?: string;
}

export interface WeeklyDay {
  day: string;
  focus: string;
}

export interface WorkoutPlan {
  title: string;
  durationMinutes: number;
  difficulty: string;
  exercises: Exercise[];
  warmup: string[];
  cooldown: string[];
  weeklySchedule?: WeeklyDay[];
}

export interface WorkoutRecord {
  id: string;
  user_id: string;
  title: string;
  duration_minutes: number;
  difficulty: string;
  data: WorkoutPlan;
  created_at: string;
}

export interface MealLog {
  id: string;
  user_id?: string;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  meal_type?: string;
  created_at: string;
}

export interface WorkoutSession {
  id?: string;
  user_id: string;
  workout_id?: string;
  title: string;
  duration_minutes: number;
  difficulty: string;
  started_at: string;
  finished_at: string;
  logs?: SessionLogEntry[];
}

export interface SessionLogEntry {
  exercise: string;
  sets: { reps: string; weight: string }[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface DashboardStats {
  workoutsCompleted: number;
  minutesTrained: number;
  currentStreak: number;
  caloriesBurned: number;
}

export interface ActiveWorkout {
  plan: WorkoutPlan;
  workoutId: string;
}

export interface LogsView {
  sessions: WorkoutSession[];
}
