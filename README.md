# 🏔️ Raahi360 — Know Your Destination Before You Go

> AI-powered travel intelligence platform for Himalayan destinations.

![Python](https://img.shields.io/badge/Python-3.12+-blue?logo=python)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?logo=typescript)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-green?logo=fastapi)
![React](https://img.shields.io/badge/React-18+-blue?logo=react)
![License](https://img.shields.io/badge/License-MIT-yellow)

## About

Raahi360 helps travellers make informed decisions before visiting a destination by analysing current conditions, upcoming weather, visibility, snowfall, air quality and travel advisories.

**Three questions Raahi360 answers:**

1. 🔍 Where should I travel?
2. 📅 When is the best time to visit?
3. ✅ Are conditions suitable for my planned dates?

## Features

### Phase 1 (Current)
- 🏔️ **29 Himalayan Destinations** across Uttarakhand, Himachal Pradesh, and Jammu & Kashmir
- 🔍 **Search & Filter** — by state, tags, and keywords
- 🎨 **Modern UI** — responsive design with dark navy theme
- 📡 **REST API** — FastAPI backend with Swagger documentation

### Planned
- 🌤️ Live weather intelligence (Phase 3)
- 📊 Raahi Score — AI destination suitability rating (Phase 4)
- 🤖 AI Travel Assistant (Phase 5)
- 🔐 User accounts & saved trips (Phase 6)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0 |
| Database | SQLite (dev) / PostgreSQL (production) |
| Maps | Leaflet + OpenStreetMap |
| Charts | Recharts |
| ML (planned) | scikit-learn, XGBoost, Pandas |

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- (Optional) Docker & Docker Compose

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example ../.env
python seed_data.py
uvicorn app.main:app --reload
```

API documentation: http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Application: http://localhost:5173

### Docker Setup (Optional)

```bash
docker compose up --build
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/v1/destinations` | List destinations |
| GET | `/api/v1/destinations/states` | List states |
| GET | `/api/v1/destinations/tags` | List tags |
| GET | `/api/v1/destinations/{slug}` | Get destination |

### Query Parameters for `/api/v1/destinations`

| Param | Type | Description |
|-------|------|-------------|
| `state` | string | Filter by state name |
| `tags` | string | Comma-separated tag filter |
| `search` | string | Search in name/description |
| `limit` | int | Results per page (default 50) |
| `offset` | int | Pagination offset |

## Project Structure

```
raahi360/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── utils/        # Utilities
│   ├── alembic/          # Database migrations
│   ├── tests/            # Backend tests
│   └── seed_data.py      # Database seeder
├── frontend/
│   └── src/
│       ├── components/   # React components
│       ├── pages/        # Page components
│       ├── hooks/        # Custom hooks
│       ├── services/     # API clients
│       ├── types/        # TypeScript types
│       └── utils/        # Utilities
├── docker-compose.yml
├── .env.example
└── README.md
```

## Development Roadmap

| Phase | Focus | Status |
|-------|-------|--------|
| 1 | Architecture & Foundation | ✅ Current |
| 2 | Destination Discovery | 🔲 Planned |
| 3 | Live Intelligence | 🔲 Planned |
| 4 | Travel Intelligence & Raahi Score | 🔲 Planned |
| 5 | AI & ML | 🔲 Planned |
| 6 | User Features | 🔲 Planned |
| 7 | Testing & Deployment | 🔲 Planned |

## License

MIT License — see [LICENSE](LICENSE) for details.
