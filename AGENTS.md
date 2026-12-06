
# GainTrack - Project Instructions

## 1. General Rules

- Read the relevant source files before making any changes.
- Understand the existing architecture and conventions before implementing features.
- Prefer small, focused, incremental changes.
- Do not perform broad refactoring unless explicitly requested.
- Do not modify unrelated files.
- Do not create duplicate implementations of existing functionality.
- Explain the intended changes before performing non-trivial work.
- Ask for approval before destructive or high-impact operations.

## 2. Project Architecture

GainTrack is a personal nutrition and weight-gain tracking application.

### Backend
- Location: `backend/`
- Language: Python
- Framework: FastAPI
- ORM: SQLAlchemy
- Validation: Pydantic
- Database: PostgreSQL
- Migrations: Alembic
- Tests: pytest

### Frontend
- Location: `frontend/`
- Framework: Expo / React Native
- Language: TypeScript
- Navigation: Expo Router
- Localization: expo-localization and the existing translation system

Always preserve the separation between frontend and backend.

## 3. Backend Rules

- Follow the existing modular architecture under `backend/app/modules/`.
- Keep API routers, schemas, services, repositories, and models separated according to existing conventions.
- Reuse existing database dependencies and session management.
- Use Pydantic schemas for request and response validation.
- Avoid unnecessary database queries.
- Never modify existing database records manually.

### Database and Migrations
- Never run database migrations without explicit approval.
- Never modify database configuration or credentials without approval.
- Never drop, recreate, or reset databases or tables.
- Explain migration risks before proposing schema changes.

## 4. Frontend Rules

- Follow `frontend/AGENTS.md` for all frontend-specific instructions.
- Use TypeScript strict mode.
- Follow the existing Expo Router navigation structure.
- Reuse existing components, contexts, hooks, API clients, and translation utilities.
- Maintain mobile-first and cross-platform compatibility.
- Do not introduce new dependencies without explaining why they are needed.

## 5. Security

- Never expose API keys, passwords, tokens, or secrets.
- Never read, print, or modify `.env` files unless explicitly authorized.
- Never commit secrets or environment files.
- Validate and handle API errors safely.
- Do not weaken existing security settings for convenience.

## 6. Development Workflow

Before implementation:
1. Inspect relevant files.
2. Identify dependencies and potential side effects.
3. Explain the proposed approach.
4. Ask for clarification if requirements are ambiguous.

After implementation:
1. Review the complete changes.
2. Run relevant backend tests.
3. Run frontend lint and TypeScript checks when frontend files change.
4. Report exactly which files changed.
5. Report tests that passed or failed.
6. Mention any remaining risks or limitations.

## 7. User Approval Required

Always obtain explicit approval before:
- Installing or removing packages.
- Running database migrations.
- Changing database schemas or configuration.
- Deleting or overwriting existing files.
- Changing environment variables or secrets.
- Restarting services or running deployment commands.
- Performing Git commits, pushes, or destructive Git operations.
- Making broad architectural changes.

## 8. Communication

- Explain technical concepts clearly and concisely.
- Prefer Persian for explanations and reports.
- Keep code, identifiers, commands, and technical terminology in English.
- Do not assume permission to make changes beyond the requested task.
