# Titan: AI-Powered Fitness Web Application

**Live app:** https://titancoach.netlify.app/

Titan is a web application for personalized workout planning and progress tracking. It generates workout plans from the user's goals, level, equipment and schedule, lets users log each session, and tracks progress over time. It also includes nutrition logging and an AI coach chat.

This project was developed as a BSc thesis at the University of Debrecen, Faculty of Informatics: *Development of a Fitness Web Application for Personalized Workout and Progress Tracking*.

---

## Features

- **AI workout generation**: single sessions or full weekly plans, based on goal, split, muscle focus, frequency, duration, equipment and language
- **Workout session tracking**: in-session timer, per-set reps and weight, difficulty rating, session history
- **Progress dashboard**: total workouts, minutes trained, streak, calories, activity chart, recent workouts
- **Nutrition tracking**: food logging with calories and macros, meal grouping, daily totals, typeahead suggestions
- **AI coach**: chat interface for training and nutrition guidance
- **Profile and settings**: editable personal and fitness data, light/dark theme, language selection
- **Responsive design**: works on desktop and mobile
- **Guest mode**: try the app without creating an account

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS (CDN) + CSS custom properties for light/dark themes |
| Charts | Recharts |
| Backend / Database | Supabase (PostgreSQL, REST API, Realtime) |
| AI | Google Gemini (Google GenAI SDK) |
| Hosting | Netlify |

The app is a single-page application. It talks to Supabase directly through the client SDK, so there is no custom backend server.

---

## Architecture

```
React + TypeScript SPA (browser)
        │
        ├──► Supabase (PostgreSQL + API)
        │
        └──► Google Gemini (workout generation + AI coach)
```

### Database tables

| Table | Purpose |
|-------|---------|
| `profiles` | User personal and fitness data |
| `workouts` | Saved workout plans (exercises stored as JSONB) |
| `workout_sessions` | Completed sessions with performance logs (JSONB) |
| `workout_set_logs` | Per-set performance records |
| `nutrition_logs` | Logged foods with calories and macros |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS version)
- A [Supabase](https://supabase.com/) project
- A [Google Gemini API key](https://ai.google.dev/)

### Installation

```bash
git clone https://github.com/faresajeb/Titan.git
cd Titan
npm install
```

### Environment variables

Copy `.env.example` to `.env` in the project root and fill in your credentials:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

`.env` is gitignored and must never be committed. Without `VITE_GEMINI_API_KEY`, AI features fall back to local generators; without Supabase credentials, the app runs with local state only.

### Run locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in your terminal).

### Build for production

```bash
npm run build
```

The production files are generated in the `dist` folder.

### Tests and type checks

```bash
npm run typecheck
npm test
```

Vitest + Testing Library cover auth helpers (email normalization, error classification, safe redirects, login-route guard), the login UI (validation, autofill, loading/double-submit, 429 cooldown, forgot password, OAuth cancellation), and the app-level post-login guard.

### Authentication setup (Supabase dashboard)

The app uses Supabase Auth (`@supabase/supabase-js`) with localStorage or sessionStorage chosen by the "Remember me" checkbox. In your Supabase project:

1. **Authentication → Providers**: enable Email (password sign-in, sign-up, and recovery). For Google, create an OAuth 2.0 Client ID/Secret in Google Cloud Console (authorized redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`) and paste them into Supabase. For Apple, create a Services ID with the same Supabase callback URL, configure Sign in with Apple, and paste the Services ID, Team ID, Key ID, and private key into Supabase.
2. **Authentication → URL Configuration**: add your site URL and redirect URLs (e.g. `https://titancoach.netlify.app/**`, `http://localhost:5173/**`, and `http://127.0.0.1:5173/**`). The app sends an allowlisted same-origin `redirectTo` for OAuth, email confirmation, and password recovery.
3. **Authentication → Email**: configure the SMTP/mailer for confirmation and password-reset emails, and set the site URL used in those links. Decide whether email confirmation is required for new accounts.
4. **Authentication → Rate Limit**: review email and sign-in rate limits (the UI displays a calm cooldown when Supabase returns HTTP 429).
5. **Database → Policies**: secure `profiles`, `workouts`, `workout_sessions`, `nutrition_logs` with RLS tied to `auth.uid()` before enabling public sign-ups. Currently workout and nutrition rows use a browser-generated local user ID, so cross-device sync requires a data migration to `auth.uid()`.
6. Replace the placeholder `public/terms.html` and `public/privacy.html` with your reviewed legal copy.

Sign-in errors are intentionally generic so the UI never reveals whether an email is registered.

> **Windows note:** if PowerShell blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.

---

## Deployment

The app is deployed on Netlify:

1. Run `npm run build`
2. Upload the `dist` folder to Netlify
3. Set the `VITE_*` environment variables above in the Netlify dashboard (Site settings → Environment variables)

---

## Project Status and Limitations

Current limitations:

- Google and Apple sign-in require OAuth credentials configured in the Supabase dashboard; until then those buttons show a friendly "not available yet" message
- Workout/nutrition records are keyed by a browser-local ID rather than `auth.uid()`, so they do not yet sync across devices
- No social or community features
- No wearable device integration
- No exercise images or videos (text instructions only)
- No meal planning (nutrition logging only)
- No automated test suite (testing was manual and user-based)

### Roadmap

- Complete user authentication and cross-device sync
- Social features and challenges
- Wearable integration (Fitbit, Apple Watch)
- Exercise video library
- AI-generated meal plans
- Advanced analytics (strength curves, volume tracking)
- Coach/trainer dashboard
- Native mobile apps

---

## Screenshots

<!-- Add your screenshots to a /screenshots folder and uncomment the lines below -->
<!--
![Dashboard](screenshots/dashboard.png)
![Workout Generator](screenshots/generator.png)
![Nutrition Tracker](screenshots/nutrition.png)
-->

---

## Author

**Fares Ajeb**
MSc Logic and Artificial Inteligence, TU Wien.
GitHub: [@faresajeb](https://github.com/faresajeb)