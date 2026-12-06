# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

- **Now:** the developer themself — a single personal user tracking their own weight gain and daily nutrition.
- **Later:** open the app so anyone who wants to gain weight or build muscle can use it. Design and data decisions should not hardcode a single-user assumption in ways that block adding accounts later.
- Primary audience language: Persian-speaking users (fa), with English available.

## Product Purpose

GainTrack is a personal nutrition and weight-gain tracker. It estimates daily calorie and macro targets from a body profile and activity level, lets the user log meals and weight, and shows progress toward a weight goal. Success means the user logs consistently, hits daily calorie/macro targets, and sees weight move toward the goal.

## Positioning

No differentiated market positioning. GainTrack is a personal, self-built tool — "my own version" — not a product competing on a unique claim. Its practical edge is being Persian-first, weight-gain-focused (not weight-loss), and tailored to the owner's own workflow.

## Operating Context

- Mobile app built with Expo / React Native, targeting iOS and Android (and web), with a single shared design language.
- Persian is the default language; English is supported; RTL layout is native to the experience.
- Daily ritual: open dashboard, log meals by meal type (breakfast/lunch/dinner/snack), enter current weight, review progress.
- Backend: FastAPI + PostgreSQL (SQLAlchemy, Pydantic, Alembic).

## Capabilities and Constraints

- **Profile:** age, gender, height, current weight, target weight, activity level (sedentary→very active), fitness goal (weight gain / muscle gain / maintenance). API: `POST`/`GET /users/profile`. Single profile, no auth yet.
- **Nutrition engine:** BMR via Mifflin-St Jeor; TDEE via activity factor; +250 kcal surplus for weight/muscle gain (0 for maintenance); macros = protein 1.8 g/kg, fat 25% of calories, carbs as remainder.
- **Foods:** catalog CRUD + search + per-quantity nutrition (values defined per 100 g). Currently populated only via API; **no bundled dataset or seed exists**.
- **Food logs:** log a food with quantity and meal type; daily summary.
- **Weight tracking:** weight logs, latest weight, progress (first/latest/change/records).
- **Dashboard:** combines nutrition targets, today's consumed/remaining, and weight progress.
- **Frontend state:** Dashboard, Food, and Weight screens exist. **Nutrition and Profile tabs are empty placeholders** and are the next surfaces to build.
- **Planned:** multi-user support (not yet designed or implemented).

## Brand Commitments

- Name: **GainTrack**.
- Bilingual, Persian-first (fa default, en supported) with full RTL.
- Purple accent (`#8B5CF6` light / `#A78BFA` dark) with light/dark themes.
- Friendly, informal Persian voice (second-person "تو").

## Evidence on Hand

- No real food dataset, seed, testimonials, benchmarks, or press exist in the repo. Any food nutrition values added are approximate, well-known per-100 g figures, not an authoritative database. Future work must not present fabricated data as verified.

## Product Principles

1. **Weight-gain first:** targets assume a surplus; never default to weight-loss framing.
2. **Persian-first and RTL-native:** `fa` is the default; every screen is localized for `fa` and `en`.
3. **Estimate from the body:** targets derive from the user's profile, activity level, and latest weight — not generic constants.
4. **Low-friction daily logging:** meal and weight entry should be fast and forgiving.
5. **Single-user now, multi-user later:** avoid assumptions that would block adding accounts.

## Accessibility & Inclusion

- RTL and bilingual support are required across all screens.
- Persian/Arabic digit input should be accepted where numeric entry matters.
