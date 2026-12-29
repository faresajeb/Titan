# REBUILD_SPEC — Titan: Elite Fitness AI

Reverse-engineered specification derived from `index.html` and `bundle.pretty.js`.
`assets/index-bkuz-tcd.js` was intentionally **not modified**.

## 1. App Overview

- **Type:** Single-page React 19 app ("Titan - Elite Fitness AI"), fitness/nutrition companion.
- **Entry:** `index.html` → `<div id="root">` mounted by `bundle.pretty.js` (root component `Fee`).
- **Styling:** Tailwind CSS via CDN + Inter font; `dark`/`light` class on `<html>`.
- **Widgets/Libs (import map in `index.html`):** `react@19.2`, `react-dom@19`, `lucide-react`, `recharts`, `@google/genai`.
- **Backend:** Supabase (client `Jn`). **AI:** Google Gemini via `@google/genai`, model `gemini-2.5-flash`.
- **Persistence:** Supabase tables + `localStorage` cache.

> Note: `index.html` references `/assets/index-BKuZ-tCd.js` (mixed case) and `/index.css`; on disk the file is `assets/index-bkuz-tcd.js` and no `index.css` exists.

### External config (hard-coded)
- Supabase URL: `https://jrwkbmlluflwxqnkxpcj.supabase.co` + anon key (JWT) — `bundle.pretty.js:55210`.
- Gemini model: `gemini-2.5-flash`.

## 2. Routes / Navigation

There is **no URL router** — navigation is a single `activeTab` string in React state (`bundle.pretty.js:56949`). Default tab = `dashboard`.

Sidebar items (`bundle.pretty.js:56851-56887`):

| id (route key) | Label (en) | Component rendered |
|---|---|---|
| `dashboard` | Dashboard | Inline stats + chart + recent list |
| `workout` | Titan Generator | `Nj` (generator) / `D1` (player) — `bundle.pretty.js:23801`, `:56653` |
| `workouts` | Workouts | Saved-plans list + `D1` player |
| `nutrition` | Nutrition | `Gee` — `bundle.pretty.js:55214` |
| `coach` | Titan Coach | `pQ` (chat) — `bundle.pretty.js:44928` |
| `profile` | My Profile | `bQ` — `bundle.pretty.js:45502` |
| `settings` | Settings | `Hee` — `bundle.pretty.js:55833` |

**Auth gate (not a tab):** `Fee` renders `yQ` (`bundle.pretty.js:45134`) until a profile exists. `yQ` has internal steps:
- `auth` — sign-in screen (Google / Apple / Facebook / Guest / Email+Password). All providers are mock and just advance to onboarding.
- `personal` — name, age, height, weight.
- `fitness` — gender, level, genetic advantages → completes onboarding.

## 3. UI Sections

- **Sidebar / nav (`Vee`):** mobile top bar (TITAN logo + hamburger) and desktop sidebar (`TITAN` / "Elite Fitness AI"), active-tab highlight. `bundle.pretty.js:56844`.
- **Dashboard:** welcome header (name + level); 4 stat cards (Workouts, Minutes, Streak, Calories); weekly activity chart (`hQ`, recharts via `N` data); "Generate Today's Workout" CTA; "Workouts" recent-list (last 5). `bundle.pretty.js:57280-57469`.
- **Titan Generator (`Nj`):** parameter form — Primary Goal, Weekly Split, Session Focus, Experience, Frequency (`3 days/week`…), Duration (min), Equipment; "Generate Titan Plan". Renders returned plan (exercises, warm-up, cool-down, weekly schedule). Has a **local fallback generator** if the AI call fails. `bundle.pretty.js:23801`+.
- **Workout Player (`D1`):** live timer, per-exercise set rows with Reps/Weight inputs, finish → writes `workout_sessions`. `bundle.pretty.js:56653`.
- **Workouts (saved):** list from `workouts` table; actions Start / Edit (inline `D` editor) / View Logs (`K` sessions view). `bundle.pretty.js:57505-57795`.
- **Nutrition (`Gee`):** Calculator card (TDEE + Deficit/Maintenance/Surplus; editable Age/Weight/Height/Activity); "Log Meal" (meal-type select, autocomplete, AI macro analysis); meals grouped by meal type; sticky total-Calories panel. `bundle.pretty.js:55214-55831`.
- **Titan Coach (`pQ`):** chat thread, message bubbles, typing indicator, input form → `gemini-2.5-flash` chat. `bundle.pretty.js:44928`.
- **My Profile (`bQ`):** avatar + name/level/gender; editable name, age, height, weight (personal section, plus fitness fields); Save Changes; change-password (mock alert); delete account / logout. `bundle.pretty.js:45502`.
- **Settings (`Hee`):** Appearance (theme toggle dark/light), Language selector (6 langs), Reset app data (`confirm` → clears `titanProfile` → reload), Logout. `bundle.pretty.js:55833`.

## 4. State & Storage

### App-level React state (`Fee`, `bundle.pretty.js:56946-56964`)
| State | Default | Purpose |
|---|---|---|
| `t` (profile) | `null` | User profile object |
| `n` (userId) | `null` | Local client UUID |
| `i` (profileId) | `null` | Supabase `profiles.id` |
| `l` (activeTab) | `"dashboard"` | Current route key |
| `d` (isMobileMenuOpen) | `false` | Mobile nav |
| `h` (theme) | `"dark"` | `"dark"` / `"light"` |
| `y` (language) | `Kr.EN` | i18n language code |
| `E` (stats) | `{workoutsCompleted, minutesTrained, currentStreak, caloriesBurned}` | Dashboard metrics |
| `N` | `[]` | Weekly chart series (Mon–Sun) |
| `k` | `[]` | Recent workouts (last 5) |
| `P` | `null` | Active workout `{plan, workoutId}` |
| `D` | `null` | Workout being edited |
| `K` | `null` | Logs view `{sessions}` |

Profile object shape: `{ name, age, height(string), weight(string), level, gender, geneticAdvantages, isGuest }`.

### localStorage keys
| Key | Value |
|---|---|
| `titanProfile` | JSON profile object |
| `titanUserId` | Client UUID (created if absent) |
| `titanProfileId` | Supabase `profiles.id` |
| `titanTheme` | `"dark"` / `"light"` |
| `titanLang` | Language code (`en`,`hu`,`ar`,`fr`,`es`,`ru`) |
| `titanDailyLog:{userId\|guest}:{dateString}` | Cached daily food-log array |

(Supabase auth also manages its own `supabase.*` keys internally.)

### Supabase tables (from `.from(...)` calls)
| Table | Columns referenced | Used by |
|---|---|---|
| `profiles` | `id, name, age, height, weight, gender, level, genetics` | onboarding/profile save |
| `workouts` | `id, user_id, title, duration_minutes, difficulty, data(jsonb), created_at` | generator save, list, edit |
| `nutrition_logs` | `id, user_id, food_name, calories, protein, carbs, fats, created_at` | meal logging, daily totals |
| `workout_sessions` | `user_id, workout_id, title, duration_minutes, difficulty, started_at, finished_at, logs(jsonb)` | session recording, logs view |

## 5. Calculators

All in `bundle.pretty.js`.

1. **BMR — Mifflin-St Jeor** (`:55243-55252`)
   - Male: `10*weight + 6.25*height - 5*age + 5`
   - Female: `10*weight + 6.25*height - 5*age - 161`
   - Defaults when input missing: weight 70, height 175, age 25.
2. **TDEE** = `round(BMR * activityFactor)`. Activity factors (`:55555-55574`):
   `1.2` Sedentary · `1.375` Light · **`1.55` Moderate (default)** · `1.725` Active · `1.9` Athlete.
3. **Calorie targets** (`:55253-55255`): Deficit = `TDEE - 500`, Maintenance = `TDEE`, Surplus = `TDEE + 500`.
4. **Daily macro totals** (`:55256-55264`): sum `calories, protein, carbs, fats` over the day's logged meals.
5. **Streak** (`:57019-57026`): count consecutive days (max 30) having ≥1 workout; breaks on first gap.
6. **Weekly chart series** (`:57059-57065`): Mon–Sun, pseudo-random duration `20–79` min.
7. **Food macro fallback** (`:23639-23725`): local heuristic table (kcal/protein/carbs/fat per food) used when Gemini is unavailable.
8. **Session duration** (`:56656-56659`): client-side timer, `floor((now - start)/1000)` seconds, rendered `m:ss`.

## 6. AI Functions (gemini-2.5-flash)

| Fn | Purpose | Notes |
|---|---|---|
| `Tj` (`:23452`) | Generate workout / weekly plan | Structured JSON schema `Ej` (`:23399`): `title, durationMinutes, difficulty, exercises[], warmup, cooldown, weeklySchedule[]`; language-aware; local fallback on error |
| `Cj` (`:23639`) | Analyze food → macros | Schema `Aj` (`:23625`): `calories, protein, carbs, fats, foodName` |
| `kj` (`:23727`) | Coach chat reply | Uses accumulated chat history |

## 7. Enums / Constants

- **Goal (`jo`, `:13359`):** Weight Loss (Cut), Muscle Gain (Hypertrophy), Strength Training, Endurance / Cardio, Flexibility / Mobility, General Health.
- **Level (`Rl`):** Beginner, Intermediate, Advanced.
- **Gender (`Ml`):** Male, Female, Prefer not to say.
- **Split (`Fr`):** Push / Pull / Legs, Upper / Lower, Body Part Split (Bro Split), Full Body, Custom / Mixed.
- **Language (`Kr`):** `en, hu, ar, fr, es, ru` (`ar` sets `dir="rtl"`).
- **i18n (`$ee`, `:56003`):** per-language object with keys `nav, dashboard, workout, nutrition, coach, profile, settings, auth`.

## 8. Rebuild Checklist

1. `index.html`: keep import map (react/react-dom/lucide-react/recharts/@google/genai), Tailwind CDN + Inter, `<div id="root">`, custom scrollbar + fade-in CSS, module script.
2. Implement root `Fee`: auth gate → sidebar layout with 7 tabs driven by `activeTab`.
3. Implement components: `Vee`, dashboard inline, `Nj`, `D1`, `Gee`, `pQ`, `bQ`, `Hee`, `yQ`, chart `hQ`.
4. Wire localStorage keys + Supabase client/tables exactly as above so existing data stays compatible.
5. Re-implement calculators (Mifflin-St Jeor → TDEE × activity → ±500) and the three Gemini functions with their JSON schemas.
