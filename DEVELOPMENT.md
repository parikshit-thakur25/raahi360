# Raahi360 — Development Guide

This document covers the architecture, conventions, and workflows for contributing to Raahi360.

## Architecture Overview

Raahi360 follows a **3-tier architecture**:

```
┌─────────────────┐     HTTP/JSON      ┌─────────────────┐     SQL (async)     ┌─────────────────┐
│                 │  ───────────────►   │                 │  ───────────────►   │                 │
│   React + Vite  │                    │    FastAPI       │                    │  SQLite / PG    │
│   (Frontend)    │  ◄───────────────  │    (Backend)     │  ◄───────────────  │  (Database)     │
│   Port 5173     │     JSON           │    Port 8000     │     Rows           │                 │
└─────────────────┘                    └─────────────────┘                    └─────────────────┘
```

- **Frontend** — React 18 SPA built with Vite and TypeScript. Communicates with the backend via a REST API client (`src/services/api.ts`).
- **Backend** — Python FastAPI application using async SQLAlchemy 2.0 for database access. Exposes versioned REST endpoints under `/api/v1/`.
- **Database** — SQLite with `aiosqlite` for local development; PostgreSQL with `asyncpg` for production and Docker.

## How to Add a New Destination

1. Open `backend/seed_data.py`.
2. Add a new destination dictionary to the `DESTINATIONS` list:

   ```python
   {
       "name": "Chopta",
       "slug": "chopta",
       "state": "Uttarakhand",
       "latitude": 30.2936,
       "longitude": 79.2108,
       "altitude_meters": 2680,
       "description": "Mini Switzerland of Uttarakhand, gateway to Tungnath and Chandrashila.",
       "tags": ["trekking", "temple", "meadow"],
       "best_months": [3, 4, 5, 9, 10, 11],
   }
   ```

3. Run the seeder to reload data:

   ```bash
   cd backend
   source venv/bin/activate
   python seed_data.py
   ```

   The seeder uses upsert logic — existing destinations are updated, new ones are inserted.

## Backend Conventions

### Request Flow

Every request follows the **router → service → database** pattern:

```
Router (app/api/)
  │  Receives request, validates input via Pydantic schema
  ▼
Service (app/services/)
  │  Business logic, data transformation
  ▼
Database (SQLAlchemy models + async session)
  │  Query execution via async session
  ▼
Response (Pydantic schema serialisation)
```

### File Organisation

| Directory | Purpose |
|-----------|---------|
| `app/api/` | Route handlers (one file per resource, e.g. `destinations.py`) |
| `app/models/` | SQLAlchemy ORM models |
| `app/schemas/` | Pydantic request/response schemas |
| `app/services/` | Business logic layer |
| `app/utils/` | Shared utilities (config, database session, etc.) |

### Key Rules

- **Always use async** — all database calls use `async/await` with `AsyncSession`.
- **Validate with Pydantic** — never trust raw request data; define schemas for all inputs and outputs.
- **Use dependency injection** — inject the database session via FastAPI's `Depends()`.
- **Version the API** — all endpoints live under `/api/v1/`.

## Frontend Conventions

### Component Structure

Each component lives in its own folder when it has associated styles or sub-components:

```
src/components/
├── DestinationCard/
│   ├── DestinationCard.tsx
│   └── index.ts
├── SearchBar/
│   ├── SearchBar.tsx
│   └── index.ts
└── Layout/
    ├── Header.tsx
    ├── Footer.tsx
    └── index.ts
```

### Key Rules

- **TypeScript interfaces** — define all props and API response types in `src/types/`.
- **Tailwind utility classes** — use Tailwind for all styling; avoid custom CSS files unless absolutely necessary.
- **Custom hooks** — extract reusable logic (API calls, debounce, etc.) into `src/hooks/`.
- **API client** — all backend calls go through the centralised client in `src/services/api.ts`; never use `fetch` directly in components.

## Testing

### Backend Tests

```bash
cd backend
source venv/bin/activate
pytest
```

Test structure mirrors the application structure:

```
tests/
├── conftest.py          # Fixtures (test DB, client, seed data)
├── test_destinations.py # Destination endpoint tests
└── test_health.py       # Health check tests
```

- Tests use an **in-memory SQLite** database (configured in `conftest.py`).
- Use `httpx.AsyncClient` with `pytest-asyncio` to test async endpoints.
- Aim for tests covering: happy path, edge cases (empty results, invalid input), and error responses.

### Frontend Tests (Planned)

Vitest + React Testing Library will be added in Phase 7.

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | `sqlite+aiosqlite:///./raahi360.db` | Async database connection string |
| `APP_NAME` | No | `Raahi360` | Application name |
| `DEBUG` | No | `true` | Enable debug mode and verbose logging |
| `CORS_ORIGINS` | No | `["http://localhost:5173"]` | Allowed CORS origins (JSON array) |
| `OWM_API_KEY` | Phase 3+ | — | OpenWeatherMap API key |
| `JWT_SECRET_KEY` | Phase 6+ | — | Secret key for JWT token signing |
| `JWT_ALGORITHM` | Phase 6+ | `HS256` | JWT signing algorithm |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Phase 6+ | `30` | Access token lifetime in minutes |

## Code Style

### Python

- Follow **PEP 8**.
- Use **type hints** on all function signatures.
- Maximum line length: **120 characters**.
- Format with `black` and lint with `ruff` (configuration in `pyproject.toml` when added).

### TypeScript

- Follow **ESLint default rules** (via Vite's default config).
- Use **functional components** with hooks — no class components.
- Prefer **named exports** over default exports.
- Use **strict TypeScript** (`strict: true` in `tsconfig.json`).
