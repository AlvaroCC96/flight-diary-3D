# Flight Diary 3D

A web app to log your personal flights and visualize them on an interactive 3D globe with animated route arcs, statistics, and flight details.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, react-globe.gl, Zustand, Recharts |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic v2 |
| Database | PostgreSQL 16 |
| External API | AeroDataBox (optional), AviationStack (optional) |

---

## Quick Start

### 1. Start the database

```bash
docker compose up -d
```

This starts a PostgreSQL container on port 5432. Tables and airport seed data are created automatically on first backend startup.

---

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy and edit env file
cp .env.example .env

# Start the API
uvicorn app.main:app --reload --port 8000
```

API available at: http://localhost:8000  
Interactive docs: http://localhost:8000/docs

---

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

App available at: http://localhost:5173

---

## Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/flight_diary

# Optional — needed for automatic flight lookup
AERODATABOX_API_KEY=your_key_here
AVIATIONSTACK_API_KEY=your_key_here
```

API keys are **optional** for MVP. Without them, you can still log flights manually.

- [AeroDataBox](https://rapidapi.com/aedbx-aedbx/api/aerodatabox) — recommended, free tier available
- [AviationStack](https://aviationstack.com) — alternative, free tier available

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/flights/search` | Lookup flight info from external API |
| POST | `/flights/` | Create / log a flight |
| GET | `/flights/` | List flights (supports filters) |
| GET | `/flights/{id}` | Get single flight detail |
| PUT | `/flights/{id}` | Update seat, notes, status |
| DELETE | `/flights/{id}` | Delete a flight |
| GET | `/stats/` | Get aggregate statistics |
| GET | `/airports/` | List/search airports |
| GET | `/health` | Health check |

### Filter params for GET `/flights/`

- `search` — flight number substring
- `year` — integer year
- `airline` — airline name substring
- `country` — country substring
- `trip_type` — work / vacation / family / other
- `past_only` — boolean
- `future_only` — boolean

---

## Features (MVP)

- [x] Manual flight logging with form
- [x] Auto flight lookup via external API (AeroDataBox / AviationStack)
- [x] 130+ world airports seeded automatically
- [x] 3D globe with animated arc routes
- [x] Airport autocomplete search
- [x] Flight detail page with mini-map
- [x] Flight list with filters (year, airline, country, trip type, past/future)
- [x] Dashboard with stats cards + globe
- [x] Statistics page with bar charts, pie chart, leaderboards
- [x] Seat type detection (window / aisle / middle)
- [x] Haversine distance calculation
- [x] Dark mode design with glassmorphism

## Roadmap

- [ ] User authentication (JWT)
- [ ] Import from CSV / spreadsheet
- [ ] Upload boarding pass photo
- [ ] Gamification badges
- [ ] PWA / mobile app
- [ ] Share flight diary publicly
- [ ] Full-text airport search with 10k+ airports
- [ ] Carbon footprint estimates

---

## Seat Type Detection

| Letter | Type |
|--------|------|
| A, F | Window |
| C, D | Aisle |
| B, E | Middle |
| Other | Unknown |

---

## Development Notes

- Airport seed data (~130 major world airports) is loaded automatically at startup if the airports table is empty.
- The backend acts as a proxy for external APIs — API keys never reach the frontend.
- Distance between airports is calculated using the Haversine formula.
- Duplicate prevention is handled at the application level (same user + flight_number + date).
