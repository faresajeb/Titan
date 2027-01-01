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
    injuries: string;
    injuriesPlaceholder: string;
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
    subtitle: string;
    appearance: string;
    theme: string;
    dark: string;
    light: string;
    language: string;
    data: string;
    resetData: string;
    logout: string;
    account: string;
    password: string;
    passwordHint: string;
    passwordSent: string;
    guestHint: string;
    syncedHint: string;
  };
  auth: {
    welcome: string;
    signInPrompt: string;
    continueGoogle: string;
    continueApple: string;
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
    rememberMe: string;
    forgotPassword: string;
    createAccount: string;
    haveAccount: string;
    showPassword: string;
    hidePassword: string;
    capsLock: string;
    emailRequired: string;
    emailInvalid: string;
    passwordRequired: string;
    passwordTooShort: string;
    confirmPassword: string;
    confirmPasswordMismatch: string;
    signingIn: string;
    creatingAccount: string;
    sendingReset: string;
    updatingPassword: string;
    resending: string;
    errorInvalidCredentials: string;
    errorRateLimited: string;
    errorRateLimitedRetry: string;
    errorUnverified: string;
    errorNetwork: string;
    errorProviderUnavailable: string;
    errorCancelled: string;
    errorWeakPassword: string;
    errorGeneric: string;
    forgotTitle: string;
    forgotDescription: string;
    forgotSuccess: string;
    sendResetLink: string;
    backToSignIn: string;
    verifyTitle: string;
    verifyDescription: string;
    resendVerification: string;
    verificationSent: string;
    resetTitle: string;
    resetDescription: string;
    newPassword: string;
    saveNewPassword: string;
    passwordUpdated: string;
    terms: string;
    privacy: string;
    legalNotice: string;
    passwordHint: string;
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
    settings: 'Profile & Settings',
    logout: 'Logout',
    appName: 'TITAN',
    tagline: 'Elite Fitness AI',
  },
  dashboard: {
    welcome: 'Welcome back',
    subtitle: 'Ready to crush todayΓÇÖs session?',
    currentLevel: 'Current Level',
    workouts: 'Workouts',
    minutes: 'Minutes',
    streak: 'Streak',
    calories: 'Calories',
    weeklyActivity: 'Weekly Activity',
    generateToday: 'Generate TodayΓÇÖs Workout',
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
    injuries: 'Injuries / Limitations (optional)',
    injuriesPlaceholder: 'Bad knees, no overhead press, lower back pain',
    generate: 'Generate Titan Plan',
    generating: 'Generating...',
    warmup: 'Warm-up',
    cooldown: 'Cool-down',
    exercises: 'Exercises',
    weeklySchedule: 'Weekly Schedule',
    savePlan: 'Save Plan',
    startWorkout: 'Start Workout',
    saved: 'Plan saved!',
    saveFailed: 'Could not save plan ΓÇö check your connection.',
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
    todayTotal: 'TodayΓÇÖs Total',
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
    title: 'Profile & Settings',
    subtitle: 'Manage your athlete profile, preferences, and account.',
    appearance: 'Appearance',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
    language: 'Language',
    data: 'Data',
    resetData: 'Reset App Data',
    logout: 'Logout',
    account: 'Account & data',
    password: 'Password',
    passwordHint: "We'll email you a secure link to change your password.",
    passwordSent: 'Password reset link sent to your email.',
    guestHint: 'Guest profile — stored on this device only.',
    syncedHint: 'Saved to your Titan account.',
  },
  auth: {
    welcome: 'Titan AI',
    signInPrompt: 'Your personal AI fitness architect.',
    continueGoogle: 'Continue with Google',
    continueApple: 'Continue with Apple',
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
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    createAccount: 'Create an account',
    haveAccount: 'Already have an account? Sign in',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    capsLock: 'Caps Lock is on',
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordTooShort: 'Password must be at least 6 characters.',
    confirmPassword: 'Confirm password',
    confirmPasswordMismatch: 'Passwords do not match.',
    signingIn: 'Signing inΓÇª',
    creatingAccount: 'Creating accountΓÇª',
    sendingReset: 'Sending reset linkΓÇª',
    updatingPassword: 'Updating passwordΓÇª',
    resending: 'ResendingΓÇª',
    errorInvalidCredentials: 'That email or password is incorrect. Please try again.',
    errorRateLimited: 'Too many attempts. Please wait a moment before trying again.',
    errorRateLimitedRetry: 'Too many attempts. Please wait {seconds} seconds before trying again.',
    errorUnverified: 'Please verify your email address before signing in.',
    errorNetwork: 'We could not reach the server. Check your connection and try again.',
    errorProviderUnavailable: 'That sign-in method is not available yet. Please sign in with email instead.',
    errorCancelled: 'Sign-in was cancelled. You can try again whenever you are ready.',
    errorWeakPassword: 'Choose a stronger password (at least 6 characters).',
    errorGeneric: 'Something went wrong. Please try again.',
    forgotTitle: 'Reset your password',
    forgotDescription: 'Enter your email and we will send you a link to choose a new password.',
    forgotSuccess: 'If an account exists for that email, a password reset link is on its way. Check your inbox.',
    sendResetLink: 'Send reset link',
    backToSignIn: 'Back to sign in',
    verifyTitle: 'Check your email',
    verifyDescription: 'We sent a verification link to {email}. Open it to activate your account, then sign in.',
    resendVerification: 'Resend verification email',
    verificationSent: 'If your account needs verification, a new link has been sent.',
    resetTitle: 'Choose a new password',
    resetDescription: 'Enter a new password for your Titan account.',
    newPassword: 'New password',
    saveNewPassword: 'Save new password',
    passwordUpdated: 'Your password has been updated.',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    legalNotice: 'By continuing, you agree to our Terms of Service and Privacy Policy.',
    passwordHint: 'Use at least 6 characters.',
  },
};

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

const HU: DeepPartial<Translation> = {
  nav: {
    dashboard: '├üttekint├⌐s', workout: 'Titan Gener├ítor', workouts: 'Edz├⌐sek',
    nutrition: 'T├ípl├ílkoz├ís', coach: 'Titan Coach', profile: 'Profilom',
    settings: 'Be├íll├¡t├ísok', logout: 'Kijelentkez├⌐s', tagline: 'Elit Fitness AI',
  },
  dashboard: {
    welcome: '├£dv ├║jra', subtitle: 'K├⌐szen ├íllsz a mai edz├⌐sre?', workouts: 'Edz├⌐sek',
    minutes: 'Percek', streak: 'Sorozat', calories: 'Kal├│ria', weeklyActivity: 'Heti aktivit├ís',
    generateToday: 'Mai edz├⌐s gener├íl├ísa', recentWorkouts: 'Legut├│bbi edz├⌐sek',
    noWorkouts: 'M├⌐g nincs edz├⌐s. Gener├íld az els┼æ terved!',
  },
};

const AR: DeepPartial<Translation> = {
  nav: {
    dashboard: '┘ä┘ê╪¡╪⌐ ╪º┘ä╪¬╪¡┘â┘à', workout: '┘à┘ê┘ä┘æ╪» ╪¬┘è╪¬╪º┘å', workouts: '╪º┘ä╪¬┘à╪º╪▒┘è┘å',
    nutrition: '╪º┘ä╪¬╪║╪░┘è╪⌐', coach: '┘à╪»╪▒╪¿ ╪¬┘è╪¬╪º┘å', profile: '┘à┘ä┘ü┘è ╪º┘ä╪┤╪«╪╡┘è',
    settings: '╪º┘ä╪Ñ╪╣╪»╪º╪»╪º╪¬', logout: '╪¬╪│╪¼┘è┘ä ╪º┘ä╪«╪▒┘ê╪¼', tagline: '┘à╪»╪▒╪¿ ╪º┘ä┘ä┘è╪º┘é╪⌐ ╪º┘ä╪░┘â┘è',
  },
  dashboard: {
    welcome: '┘à╪▒╪¡╪¿┘ï╪º ╪¿╪╣┘ê╪»╪¬┘â', subtitle: '┘ç┘ä ╪ú┘å╪¬ ┘à╪│╪¬╪╣╪» ┘ä╪¬┘à╪º╪▒┘è┘å ╪º┘ä┘è┘ê┘à╪ƒ', workouts: '╪º┘ä╪¬┘à╪º╪▒┘è┘å',
    minutes: '╪º┘ä╪»┘é╪º╪ª┘é', streak: '╪º┘ä╪¬╪¬╪º╪¿╪╣', calories: '╪º┘ä╪│╪╣╪▒╪º╪¬', weeklyActivity: '╪º┘ä┘å╪┤╪º╪╖ ╪º┘ä╪ú╪│╪¿┘ê╪╣┘è',
    generateToday: '╪ú┘å╪┤╪ª ╪¬┘à╪▒┘è┘å ╪º┘ä┘è┘ê┘à', recentWorkouts: '╪º┘ä╪¬┘à╪º╪▒┘è┘å ╪º┘ä╪ú╪«┘è╪▒╪⌐',
    noWorkouts: '┘ä╪º ╪¬┘ê╪¼╪» ╪¬┘à╪º╪▒┘è┘å ╪¿╪╣╪». ╪ú┘å╪┤╪ª ╪«╪╖╪¬┘â ╪º┘ä╪ú┘ê┘ä┘ë!',
  },
};

const FR: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Tableau de bord', workout: 'G├⌐n├⌐rateur Titan', workouts: 'Entra├«nements',
    nutrition: 'Nutrition', coach: 'Coach Titan', profile: 'Mon profil',
    settings: 'Param├¿tres', logout: 'D├⌐connexion', tagline: 'IA Fitness dΓÇÖ├⌐lite',
  },
  dashboard: {
    welcome: 'Bon retour', subtitle: 'Pr├¬t ├á r├⌐ussir la s├⌐ance du jour ?', workouts: 'Entra├«nements',
    minutes: 'Minutes', streak: 'S├⌐rie', calories: 'Calories', weeklyActivity: 'Activit├⌐ hebdomadaire',
    generateToday: 'G├⌐n├⌐rer lΓÇÖentra├«nement du jour', recentWorkouts: 'Entra├«nements r├⌐cents',
    noWorkouts: 'Aucun entra├«nement. G├⌐n├⌐rez votre premier plan !',
  },
};

const ES: DeepPartial<Translation> = {
  nav: {
    dashboard: 'Panel', workout: 'Generador Titan', workouts: 'Entrenamientos',
    nutrition: 'Nutrici├│n', coach: 'Coach Titan', profile: 'Mi perfil',
    settings: 'Ajustes', logout: 'Cerrar sesi├│n', tagline: 'IA Fitness de ├⌐lite',
  },
  dashboard: {
    welcome: 'Bienvenido de nuevo', subtitle: '┬┐Listo para la sesi├│n de hoy?', workouts: 'Entrenamientos',
    minutes: 'Minutos', streak: 'Racha', calories: 'Calor├¡as', weeklyActivity: 'Actividad semanal',
    generateToday: 'Generar el entrenamiento de hoy', recentWorkouts: 'Entrenamientos recientes',
    noWorkouts: 'A├║n no hay entrenamientos. ┬íGenera tu primer plan!',
  },
};

const RU: DeepPartial<Translation> = {
  nav: {
    dashboard: '╨ƒ╨░╨╜╨╡╨╗╤î', workout: '╨ô╨╡╨╜╨╡╤Ç╨░╤é╨╛╤Ç Titan', workouts: '╨ó╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨║╨╕',
    nutrition: '╨ƒ╨╕╤é╨░╨╜╨╕╨╡', coach: '╨ó╤Ç╨╡╨╜╨╡╤Ç Titan', profile: '╨£╨╛╨╣ ╨┐╤Ç╨╛╤ä╨╕╨╗╤î',
    settings: '╨¥╨░╤ü╤é╤Ç╨╛╨╣╨║╨╕', logout: '╨Æ╤ï╨╣╤é╨╕', tagline: '╨¡╨╗╨╕╤é╨╜╤ï╨╣ ╤ä╨╕╤é╨╜╨╡╤ü ╨ÿ╨ÿ',
  },
  dashboard: {
    welcome: '╨í ╨▓╨╛╨╖╨▓╤Ç╨░╤ë╨╡╨╜╨╕╨╡╨╝', subtitle: '╨ô╨╛╤é╨╛╨▓╤ï ╨║ ╤ü╨╡╨│╨╛╨┤╨╜╤Å╤ê╨╜╨╡╨╣ ╤é╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨║╨╡?', workouts: '╨ó╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨║╨╕',
    minutes: '╨£╨╕╨╜╤â╤é╤ï', streak: '╨í╨╡╤Ç╨╕╤Å', calories: '╨Ü╨░╨╗╨╛╤Ç╨╕╨╕', weeklyActivity: '╨¥╨╡╨┤╨╡╨╗╤î╨╜╨░╤Å ╨░╨║╤é╨╕╨▓╨╜╨╛╤ü╤é╤î',
    generateToday: '╨í╨╛╨╖╨┤╨░╤é╤î ╤é╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨║╤â ╨╜╨░ ╤ü╨╡╨│╨╛╨┤╨╜╤Å', recentWorkouts: '╨¥╨╡╨┤╨░╨▓╨╜╨╕╨╡ ╤é╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨║╨╕',
    noWorkouts: '╨ƒ╨╛╨║╨░ ╨╜╨╡╤é ╤é╤Ç╨╡╨╜╨╕╤Ç╨╛╨▓╨╛╨║. ╨í╨╛╨╖╨┤╨░╨╣╤é╨╡ ╤ü╨▓╨╛╨╣ ╨┐╨╡╤Ç╨▓╤ï╨╣ ╨┐╨╗╨░╨╜!',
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

