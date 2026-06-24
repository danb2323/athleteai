# Build Plan & Deployment Guide

A step-by-step path to building AthleteAI from an empty folder, followed by deployment instructions. Useful as a portfolio narrative ("here's how I'd build this") and as an onboarding doc.

## Phase 0 — Foundations (½ day)

1. Create the monorepo folders: `backend/`, `analytics-service/`, `frontend/`, `docs/`.
2. Initialize git, add a root `.gitignore` and `.env.example`.
3. Decide the data model on paper first — the eight Prisma models — before writing code. The schema is the contract everything else depends on.

## Phase 1 — Database & backend skeleton (1–2 days)

4. Write `prisma/schema.prisma` (User, Profile, Team, Match, PlayerStatistic, AIConversation, AIMessage, SupportTicket, Message, Notification).
5. `npx prisma migrate dev --name init` against a local Postgres.
6. Stand up Express: `app.js` (helmet, cors, json, morgan, rate limit) and `server.js` (listen + graceful shutdown).
7. Add the shared infrastructure: Prisma client singleton, `ApiError`, `asyncHandler`, the central error handler, and zod validators.
8. Verify with a `/api/health` route.

## Phase 2 — Authentication (1 day)

9. Token service (sign/verify access + refresh, cookie options).
10. `requireAuth`, `optionalAuth`, and `requireRole` middleware.
11. Auth controller + routes: register, login, refresh, logout, forgot/reset password, `me`.
12. Email service for reset links (logs to console in dev when SMTP is unset).
13. Write the seed script with demo Athlete/Coach/Admin and a few matches.

## Phase 3 — Sports analytics backend (1–2 days)

14. Match controller + routes (CRUD with nested statistics, ownership scoping).
15. Stats controller for fast dashboard aggregates (totals, averages, monthly).
16. Build the Python service: FastAPI app, Pydantic request models, and `trend_analysis`, `performance_metrics`, `report_generator`, plus matplotlib chart utils.
17. Analytics client in Node + analytics controller/routes that proxy to Python (trends, chart, compare, team, report).

## Phase 4 — AI coach (1 day)

18. Modular AI layer: prompt templates, context builder, AI service wrapping OpenAI.
19. AI controller + routes: conversations list/get/delete and the `chat` endpoint (persist user message → call model → persist reply).
20. Add a per-user AI rate limit.

## Phase 5 — Support & admin (1 day)

21. Support controller/routes: create/list/get tickets, reply, update, close, with role-aware visibility.
22. Notification controller/routes + an internal `notifyUser` helper.
23. Admin controller/routes: overview metrics, user role/status management, ticket oversight.

## Phase 6 — Frontend (2–3 days)

24. Vite + Tailwind setup with the design tokens (palette, fonts, component classes).
25. Axios client with the refresh-token interceptor; per-domain API modules.
26. `AuthContext` (silent refresh on load) and `ToastContext`.
27. Routing: `App.jsx`, `ProtectedRoute`, `PublicOnlyRoute`, and `AppLayout` with role-aware nav.
28. Common components: Spinner, Logo, Badge, StatCard, EmptyState, Modal, AuthShell.
29. Pages in order of dependency: Landing → Login/Register/Reset → Dashboard → Analytics → AI Coach → Support (+ ticket detail) → Admin → Profile.
30. Chart.js setup + analytics components (trend, monthly bar, compare radar) + the match form.

## Phase 7 — Hardening & polish (1 day)

31. Tests: backend smoke tests (`npm test`), analytics unit tests (`pytest`), frontend build check.
32. Dockerfiles for all three services + `docker-compose.yml` + nginx SPA config.
33. Docs: README, this build plan, the API reference, and the architecture doc.

---

## Deployment

### Option A — Single host with Docker Compose

Good for a demo or a small VPS.

```bash
cp .env.example .env     # set JWT secrets + OPENAI_API_KEY
docker compose up --build -d
docker compose exec backend npm run seed
```

Put a reverse proxy (Caddy/nginx/Traefik) in front for TLS, pointing `:80/:443` at the frontend container and proxying `/api` to the backend.

### Option B — Managed platform (recommended for production)

**Database** — provision managed Postgres (Neon, Supabase, RDS). Copy its connection string.

**Backend** (Render / Railway / Fly.io):
- Build from `backend/Dockerfile`.
- Env vars: `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `ANALYTICS_SERVICE_URL`, `OPENAI_API_KEY`, `OPENAI_MODEL`.
- Release command (run once per deploy): `npx prisma migrate deploy`.
- Start command: `node src/server.js`.

**Analytics service** (same platform, private):
- Build from `analytics-service/Dockerfile`.
- Expose only on the internal network; set `ALLOWED_ORIGINS` to the backend's origin.
- Point the backend's `ANALYTICS_SERVICE_URL` at its internal URL.

**Frontend** (Vercel / Netlify / Cloudflare Pages, or the nginx image):
- Build command `npm run build`, output `dist/`.
- Set `VITE_API_URL` to the deployed API origin **at build time** (Vite inlines env vars).
- Ensure SPA fallback to `index.html` (the included `nginx.conf` does this).

### Production checklist

- [ ] Strong, unique `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (32+ random bytes each).
- [ ] `NODE_ENV=production` (enables secure cookies, trims logging).
- [ ] `CLIENT_URL` set to the real frontend origin (CORS + cookie correctness).
- [ ] Database backups enabled on the managed Postgres.
- [ ] `prisma migrate deploy` runs on each release, not `migrate dev`.
- [ ] Analytics service not publicly reachable.
- [ ] Real SMTP configured so password-reset emails actually send.
- [ ] HTTPS everywhere (cookies are `secure` in production).

---

## GitHub repository structure

A clean public repo for this project:

```
athleteai/
├── .github/
│   └── workflows/ci.yml        # lint + build + tests on push/PR
├── backend/
├── analytics-service/
├── frontend/
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   └── BUILD_PLAN.md
├── .env.example
├── .gitignore
├── docker-compose.yml
├── LICENSE
└── README.md
```

**Suggested CI** (`.github/workflows/ci.yml`): a matrix job that (1) installs backend deps + runs `npm test`, (2) sets up Python + runs `pytest`, and (3) runs `npm run build` in the frontend. Keeps the three services independently verifiable on every push.

**Commit hygiene** — never commit `.env`; keep `.env.example` current with every new variable. Tag releases (`v1.0.0`) so the portfolio has a clear "shipped" milestone.
