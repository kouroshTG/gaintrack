# GainTrack

**Persian-first nutrition and weight-gain tracker** — Expo / React Native app, FastAPI backend, PostgreSQL database.

[Live API](https://gaintrack-api.onrender.com/health) · [API docs](https://gaintrack-api.onrender.com/docs) · [Android build](#android-release-build)

<p align="center">
  <img src="docs/screenshots/mobile.png" width="230" alt="Food logging" />
  <img src="docs/screenshots/mobile-dashboard.png" width="230" alt="Dashboard" />
  <img src="docs/screenshots/mobile-profile.png" width="230" alt="Profile" />
</p>

<details>
<summary>Desktop layout</summary>

![Desktop layout](docs/screenshots/desktop.png)

</details>

## Overview

GainTrack helps people who want to gain weight in a controlled way: it calculates daily calorie
and macro targets from a profile (age, height, weight, activity level, goal), lets you log meals
against a built-in food catalog, and tracks weight over time on a dashboard.

The UI is Persian-first with RTL layout and full English support, and the codebase is organized
as a small monorepo with a clear backend/frontend split.

## Features

- **Profile-based targets** — BMR/TDEE calculation, calorie surplus, protein/carb/fat targets
- **Food catalog** — 55 seeded foods with per-100 g nutrition values, search, and custom foods
- **Meal logging** — log foods by weight and meal type, with a per-day summary
- **Dashboard** — consumed vs. remaining calories and macros, latest weight, weight progress
- **Weight tracking** — log weight, view history, latest entry, and progress toward the target
- **Bilingual UI** — Persian (RTL) and English, switchable at runtime
- **Offline-friendly client** — typed API client with error handling and empty states

## Tech stack

| Layer | Stack |
| --- | --- |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2, Pydantic 2, Alembic, PostgreSQL |
| Frontend | Expo SDK 58, React Native 0.88, Expo Router, TypeScript (strict) |
| Infra | Docker, Render (free web service), Neon (serverless Postgres) |

## Repository layout

```
backend/
  app/
    core/          # config, database session, dependencies
    modules/       # users, foods, food_logs, weight_tracking, nutrition, dashboard
  migrations/      # Alembic migrations
  scripts/         # seed_foods.py, reset_user_data.py, run-server.sh
  tests/           # pytest suite (in-memory SQLite)
frontend/
  src/
    app/           # Expo Router screens (tabs: dashboard, food, weight, nutrition, profile)
    api/           # typed API client
    components/    # shared UI
    constants/     # translations
    contexts/      # language context
    theme/         # design tokens
  plugins/         # Expo config plugins
  scripts/         # icon generation, Android release build
render.yaml        # Render blueprint
```

## API

All routes are served under `/api/v1`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` / `POST` | `/users/profile` | Read or create the user profile |
| `GET` / `POST` | `/foods` | List or create foods |
| `GET` | `/foods/search` | Search the catalog |
| `GET` / `DELETE` | `/foods/{food_id}` | Read or delete a food |
| `POST` | `/foods/calculate` | Nutrition for a given quantity |
| `GET` / `POST` | `/food-logs` | List or create meal entries |
| `GET` | `/food-logs/daily-summary` | Totals for a given day |
| `GET` | `/food-logs/{food_log_id}` | Read a single meal entry |
| `GET` / `POST` | `/weight-logs` | List or create weight entries |
| `GET` | `/weight-logs/latest` | Latest weight entry |
| `GET` | `/weight-logs/progress` | Progress toward the target weight |
| `POST` | `/nutrition/estimate` | Estimate targets for an ad-hoc profile |
| `GET` | `/dashboard` | Aggregated dashboard payload |

Interactive documentation is available at `/docs`.

## Getting started

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then fill in the database settings
alembic upgrade head
python scripts/seed_foods.py
uvicorn app.main:app --reload --port 8001
```

The backend reads either a single `DATABASE_URL` or the individual `DB_*` variables.

### Frontend

```bash
cd frontend
npm install
EXPO_PUBLIC_API_URL=http://127.0.0.1:8001/api/v1 npx expo start
```

`EXPO_PUBLIC_API_URL` is inlined at build time, so it must be set whenever the bundle is built.

### Android release build

Requires Node, a JDK and the Android SDK (with an NDK). The script runs `expo prebuild` when
`frontend/android` is missing, writes `local.properties`, and auto-detects the LAN IP when no API
URL is given:

```bash
EXPO_PUBLIC_API_URL=https://gaintrack-api.onrender.com/api/v1 bash frontend/scripts/build-android.sh
```

The signed APK is written to `frontend/android/app/build/outputs/apk/release/app-release.apk`.

## Deployment

- **API:** Render free web service built from `backend/Dockerfile` (`render.yaml` blueprint).
- **Database:** Neon serverless Postgres; migrations run with `alembic upgrade head`.
- **Keep-alive:** `.github/workflows/keep-alive.yml` pings `/health` every 10 minutes so the free
  instance does not spin down.

See `backend/DEPLOY.md` for the full walkthrough.

## Testing

```bash
cd backend
pip install -r requirements-dev.txt
pytest
cd frontend && npx tsc --noEmit && npx expo lint
```

## License

MIT — see [LICENSE](LICENSE).
