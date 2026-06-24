# AthleteAI

> An AI-powered performance platform for student-athletes — match analytics, a stats-aware AI coach, and a built-in support desk, behind secure role-based auth.

AthleteAI is a full-stack MVP built to look and behave like a real startup product rather than a tutorial. Athletes log matches and watch their performance trends; an AI coach gives advice grounded in their actual numbers; coaches compare players and export reports; and admins run the platform from a dedicated dashboard.

It's structured as three deployable services:

| Service | Stack | Responsibility |
|---|---|---|
| **frontend** | React + Vite + Tailwind + React Router + Chart.js | The whole UI |
| **backend** | Node + Express + Prisma + PostgreSQL | Auth, business logic, REST API, OpenAI integration |
| **analytics-service** | Python + FastAPI + Pandas + NumPy + Matplotlib | Regression-based trend analysis, comparisons, chart rendering |

---

## Why it's built this way

A few deliberate engineering decisions worth calling out for reviewers:

- **A separate Python analytics microservice.** The heavy numerical work (linear-regression trend detection, multi-player normalization, Matplotlib chart rendering) lives in a dedicated FastAPI service. This keeps the Node API focused on business logic, lets the data-science layer use the right tools (Pandas/NumPy), and demonstrates real service-to-service architecture.
- **Modular AI service.** The OpenAI integration is split into three pieces — `promptTemplates` (the coach's personality and per-intent system prompts), `contextBuilder` (turns a player's stats into LLM context), and `aiService` (the actual call). Swapping the model or provider touches one file.
- **Two-token auth.** A short-lived access token (in memory on the client) plus an httpOnly refresh-token cookie. The access token never touches `localStorage`, which keeps it out of reach of XSS, and sessions survive refreshes via the cookie.
- **Validation at the edge.** Every write endpoint validates its body with Zod before any logic runs, so controllers can trust their inputs.

---

## Repository layout

```
athleteai/
├── backend/                  # Express + Prisma API
│   ├── prisma/
│   │   ├── schema.prisma     # Full data model (8+ models)
│   │   └── seed.js           # Demo admin/coach/athlete + sample matches
│   ├── src/
│   │   ├── app.js            # Express app wiring
│   │   ├── server.js         # Entry point + graceful shutdown
│   │   ├── lib/prisma.js     # Shared Prisma client
│   │   ├── middleware/       # auth, roleCheck, errorHandler
│   │   ├── routes/           # One router per resource
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # token, email, analyticsClient
│   │   │   └── ai/           # promptTemplates, contextBuilder, aiService
│   │   └── utils/            # ApiError, asyncHandler, validators (zod)
│   ├── tests/                # Node test-runner smoke tests
│   └── Dockerfile
│
├── analytics-service/        # Python FastAPI microservice
│   ├── app.py                # FastAPI entry point
│   ├── routes/               # /analyze/* endpoints
│   ├── services/             # trend_analysis, performance_metrics, report_generator
│   ├── utils/chart_utils.py  # Matplotlib theming + base64 rendering
│   ├── tests/                # pytest unit tests
│   └── Dockerfile
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── main.jsx          # App entry (providers + router)
│   │   ├── App.jsx           # Route table
│   │   ├── api/              # Axios client + per-resource API modules
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/useApi.js   # Data-fetching hook
│   │   ├── routes/           # ProtectedRoute (auth + role guard)
│   │   ├── layouts/          # AppLayout (sidebar shell)
│   │   ├── components/       # common / analytics / ai / support / admin
│   │   └── pages/            # One file per screen
│   ├── nginx.conf            # SPA routing + API proxy for production
│   └── Dockerfile
│
├── docs/                     # Architecture, API reference, build plan
├── docker-compose.yml        # Full local stack
└── README.md
```

---

## Quick start

### Option A — Docker (everything at once)

```bash
cp .env.example .env          # add your OPENAI_API_KEY
docker compose up --build
```

Then:
- Frontend → http://localhost
- Backend API → http://localhost:5000/api/health
- Analytics → http://localhost:8000/health

Seed demo data (in a second terminal, once the stack is up):

```bash
docker compose exec backend npm run seed
```

### Option B — Run each service locally

**1. Database** — start PostgreSQL (local install or `docker run -e POSTGRES_USER=athleteai -e POSTGRES_PASSWORD=athleteai -e POSTGRES_DB=athleteai -p 5432:5432 postgres:16`).

**2. Backend**
```bash
cd backend
cp .env.example .env          # set DATABASE_URL, JWT secrets, OPENAI_API_KEY
npm install
npx prisma migrate dev --name init
npm run seed                  # optional demo data
npm run dev                   # http://localhost:5000
```

**3. Analytics service**
```bash
cd analytics-service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

**4. Frontend**
```bash
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                   # http://localhost:5173
```

### Demo accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@athleteai.app | Admin123! |
| Coach | coach@athleteai.app | Coach123! |
| Athlete | athlete@athleteai.app | Athlete123! |

---

## Feature map

**Authentication** — register, login, logout, refresh, forgot/reset password, edit profile, change password. Roles: `ATHLETE`, `COACH`, `ADMIN` (admins are provisioned manually, never via self-signup).

**Analytics** — log matches with full statistics; dashboard KPIs and recent form; performance trend lines with regression overlays; monthly output charts; coach player-comparison (radar + ranked form score) and report export.

**AI Coach** — chat assistant with one-tap intents (analyze performance, build a training plan, improve endurance/passing/shooting/fitness). Every reply is grounded in the athlete's real statistics via the context builder. Conversations are persisted.

**Support** — users open tickets, track status, and reply in a thread; admins triage, respond, change status/priority, and close.

**Admin** — platform overview (users, matches, tickets, AI usage), user management (role changes, enable/disable), and the full support queue.

---

## Tests

```bash
# Backend (Node built-in test runner)
cd backend && npm test

# Analytics (pytest)
cd analytics-service && pytest
```

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design, request flow, data model
- [`docs/API.md`](docs/API.md) — full REST endpoint reference
- [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md) — the step-by-step plan this project was built against
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — production deployment guide
