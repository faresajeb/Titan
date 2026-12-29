import type { LangCode } from './constants';

export interface Translation {
  nav: {
    dashboard: string;
    workout: string;
    workouts: string;
    nutrition: string;
    coach: string;
    profile: string;
    settings: string;
    logout: string;
    appName: string;
    tagline: string;
  };
  dashboard: {
    welcome: string;
    subtitle: string;
    currentLevel: string;
    workouts: string;
    minutes: string;
    streak: string;
    calories: string;
    weeklyActivity: string;
    generateToday: string;
    generatePlan: string;
    start: string;
    recentWorkouts: string;
    noWorkouts: string;
  };
  workout: {
    title: string;
    subtitle: string;
    primaryGoal: string;
    weeklySplit: string;
    sessionFocus: string;
    experience: string;
    frequency: string;
    duration: string;
    equipment: string;
    generate: string;
    generating: string;
    warmup: string;
    cooldown: string;
    exercises: string;
    weeklySchedule: string;
    savePlan: string;
    startWorkout: string;
    saved: string;
    saveFailed: string;
    editPlan: string;
    close: string;
    routine: string;
    sets: string;
    reps: string;
    finishWorkout: string;
  };
  nutrition: {
    title: string;
    calculator: string;
    age: string;
    weight: string;
    height: string;
    activity: string;
    tdee: string;
    deficit: string;
    maintenance: string;
    surplus: string;
    logMeal: string;
    mealType: string;
    foodName: string;
    analyze: string;
    calories: string;
    protein: string;
    carbs: string;
    fats: string;
    todayTotal: string;
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
    noMeals: string;
  };
  coach: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
  };
  profile: {
    title: string;
    personal: string;
    fitness: string;
    name: string;
    age: string;
    height: string;
    weight: string;
    level: string;
    gender: string;
    genetics: string;
    save: string;
    saved: string;
    changePassword: string;
    deleteAccount: string;
    logout: string;
  };
  settings: {
    title: string;
    appearance: string;
    theme: string;
    dark: string;
    light: string;
    language: string;
    data: string;
    resetData: string;
    logout: string;
  };
  auth: {
    welcome: string;
    signInPrompt: string;
    continueGoogle: string;
    continueApple: string;
    continueFacebook: string;
    continueGuest: string;
    email: string;
    password: string;
    signIn: string;
    orEmail: string;
    personal: string;
    fitness: string;
    name: string;
    age: string;
    height: string;
    weight: string;
    gender: string;
    level: string;
    genetics: string;
    continue: string;
    finish: string;
    namePlaceholder: string;
    back: string;
  };
}

const EN: Translation = {
  nav: {
    dashboard: 'Dashboard',
    workout: 'Titan Generator',
    workouts: 'Workouts',
    nutrition: 'Nutrition',
    coach: 'Titan Coach',
    profile: 'My Profile',
    settings: 'Settings',
    logout: 'Logout',
    appName: 'TITAN',
    tagline: 'Elite Fitness AI',
  },
  dashboard: {
    welcome: 'Welcome back',
    subtitle: 'Ready to crush today’s session?',
    currentLevel: 'Current Level',
    workouts: 'Workouts',
    minutes: 'Minutes',
    streak: 'Streak',
    calories: 'Calories',
    weeklyActivity: 'Weekly Activity',
    generateToday: 'Generate Today’s Workout',
    generatePlan: 'Generate Titan Plan',
    start: 'Start',
    recentWorkouts: 'Recent Workouts',
    noWorkouts: 'No workouts yet. Generate your first plan!',
  },
  workout: {
    title: 'Titan Generator',
    subtitle: 'Build your perfect training plan with AI',
    primaryGoal: 'Primary Goal',
    weeklySplit: 'Weekly Split',
    sessionFocus: 'Session Focus',
    experience: 'Experience',
    frequency: 'Frequency',
    duration: 'Duration (min)',
    equipment: 'Equipment',
    generate: 'Generate Titan Plan',
    generating: 'Generating...',
    warmup: 'Warm-up',
    cooldown: 'Cool-down',
    exercises: 'Exercises',
    weeklySchedule: 'Weekly Schedule',
    savePlan: 'Save Plan',
    startWorkout: 'Start Workout',
    saved: 'Plan saved!',
    saveFailed: 'Could not save plan — check your connection.',
    editPlan: 'Edit Plan',
    close: 'Close',
    routine: 'Routine',
    sets: 'Sets',
    reps: 'Reps',
    finishWorkout: 'Finish Workout',
  },
  nutrition: {
    title: 'Nutrition',
    calculator: 'Calorie Calculator',
    age: 'Age',
    weight: 'Weight (kg)',
    height: 'Height (cm)',
    activity: 'Activity Level',
    tdee: 'TDEE',
    deficit: 'Deficit',
    maintenance: 'Maintenance',
    surplus: 'Surplus',
    logMeal: 'Log Meal',
    mealType: 'Meal Type',
    foodName: 'Food name',
    analyze: 'Analyze & Log',
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fats: 'Fats',
    todayTotal: 'Today’s Total',
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snack',
    noMeals: 'No meals logged yet.',
  },
  coach: {
    title: 'Titan Coach',
    subtitle: 'Your personal AI fitness coach',
    placeholder: 'Ask your coach anything...',
    send: 'Send',
  },
  profile: {
    title: 'My Profile',
    personal: 'Personal Information',
    fitness: 'Fitness Details',
    name: 'Name',
    age: 'Age',
    height: 'Height',
    weight: 'Weight',
    level: 'Level',
    gender: 'Gender',
    genetics: 'Genetic Advantages',
    save: 'Save Changes',
    saved: 'Profile updated!',
    changePassword: 'Change Password',
    deleteAccount: 'Delete Account',
    logout: 'Logout',
  },
  settings: {
    title: 'Settings',
    appearance: 'Appearance',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    language: 'Language',
    data: 'Data',
    resetData: 'Reset App Data',
    logout: 'Logout',
  },
  auth: {
    welcome: 'Titan AI',
    signInPrompt: 'Your personal AI fitness architect.',
    continueGoogle: 'Continue with Google',
    continueApple: 'Continue with Apple',
    continueFacebook: 'Continue with Facebook',
    continueGuest: 'Continue as Guest',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign In',
    orEmail: 'Or continue with email',
    personal: 'Tell us about you',
    fitness: 'Your fitness profile',
    name: 'Name',
    age: 'Age',
    height: 'Height (cm)',
    weight: 'Weight (kg)',
    gender: 'Gender',
    level: 'Experience Level',
    genetics: 'Genetic Advantages',
    continue: 'Continue',
    finish: 'Finish',
    namePlaceholder: 'Enter your name',
    back: 'Back',
  },
};

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

const HU: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Áttekintés', workout: 'Titan Generátor', workouts: 'Edzések',
    nutrition: 'Táplálkozás', coach: 'Titan Coach', profile: 'Profilom',
    settings: 'Beállítások', logout: 'Kijelentkezés', tagline: 'Elit Fitness AI',
  },
  dashboard: {
    welcome: 'Üdv újra', subtitle: 'Készen állsz a mai edzésre?', workouts: 'Edzések',
    minutes: 'Percek', streak: 'Sorozat', calories: 'Kalória', weeklyActivity: 'Heti aktivitás',
    generateToday: 'Mai edzés generálása', recentWorkouts: 'Legutóbbi edzések',
    noWorkouts: 'Még nincs edzés. Generáld az első terved!',
  },
};

const AR: DeepPartial<Translation> = {
  nav: {
    dashboard: 'لوحة التحكم', workout: 'مولّد تيتان', workouts: 'التمارين',
    nutrition: 'التغذية', coach: 'مدرب تيتان', profile: 'ملفي الشخصي',
    settings: 'الإعدادات', logout: 'تسجيل الخروج', tagline: 'مدرب اللياقة الذكي',
  },
  dashboard: {
    welcome: 'مرحبًا بعودتك', subtitle: 'هل أنت مستعد لتمارين اليوم؟', workouts: 'التمارين',
    minutes: 'الدقائق', streak: 'التتابع', calories: 'السعرات', weeklyActivity: 'النشاط الأسبوعي',
    generateToday: 'أنشئ تمرين اليوم', recentWorkouts: 'التمارين الأخيرة',
    noWorkouts: 'لا توجد تمارين بعد. أنشئ خطتك الأولى!',
  },
};

const FR: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Tableau de bord', workout: 'Générateur Titan', workouts: 'Entraînements',
    nutrition: 'Nutrition', coach: 'Coach Titan', profile: 'Mon profil',
    settings: 'Paramètres', logout: 'Déconnexion', tagline: 'IA Fitness d’élite',
  },
  dashboard: {
    welcome: 'Bon retour', subtitle: 'Prêt à réussir la séance du jour ?', workouts: 'Entraînements',
    minutes: 'Minutes', streak: 'Série', calories: 'Calories', weeklyActivity: 'Activité hebdomadaire',
    generateToday: 'Générer l’entraînement du jour', recentWorkouts: 'Entraînements récents',
    noWorkouts: 'Aucun entraînement. Générez votre premier plan !',
  },
};

const ES: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Panel', workout: 'Generador Titan', workouts: 'Entrenamientos',
    nutrition: 'Nutrición', coach: 'Coach Titan', profile: 'Mi perfil',
    settings: 'Ajustes', logout: 'Cerrar sesión', tagline: 'IA Fitness de élite',
  },
  dashboard: {
    welcome: 'Bienvenido de nuevo', subtitle: '¿Listo para la sesión de hoy?', workouts: 'Entrenamientos',
    minutes: 'Minutos', streak: 'Racha', calories: 'Calorías', weeklyActivity: 'Actividad semanal',
    generateToday: 'Generar el entrenamiento de hoy', recentWorkouts: 'Entrenamientos recientes',
    noWorkouts: 'Aún no hay entrenamientos. ¡Genera tu primer plan!',
  },
};

const RU: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Панель', workout: 'Генератор Titan', workouts: 'Тренировки',
    nutrition: 'Питание', coach: 'Тренер Titan', profile: 'Мой профиль',
    settings: 'Настройки', logout: 'Выйти', tagline: 'Элитный фитнес ИИ',
  },
  dashboard: {
    welcome: 'С возвращением', subtitle: 'Готовы к сегодняшней тренировке?', workouts: 'Тренировки',
    minutes: 'Минуты', streak: 'Серия', calories: 'Калории', weeklyActivity: 'Недельная активность',
    generateToday: 'Создать тренировку на сегодня', recentWorkouts: 'Недавние тренировки',
    noWorkouts: 'Пока нет тренировок. Создайте свой первый план!',
  },
};

const DICTS: Record<LangCode, DeepPartial<Translation>> = { en: EN, hu: HU, ar: AR, fr: FR, es: ES, ru: RU };

function merge<T>(base: T, override: DeepPartial<T> | undefined): T {
  if (!override) return base;
  const out: any = Array.isArray(base) ? [...(base as any)] : { ...(base as any) };
  for (const key of Object.keys(override as any)) {
    const b = (base as any)[key];
    const o = (override as any)[key];
    out[key] = b && typeof b === 'object' && !Array.isArray(b) ? merge(b, o) : o;
  }
  return out as T;
}

export function getTranslation(lang: LangCode): Translation {
  return merge(EN, DICTS[lang] ?? EN);
}
