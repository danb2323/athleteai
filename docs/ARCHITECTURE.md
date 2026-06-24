# Architecture

## System overview

AthleteAI is split into three deployable services plus a database:

| Service          | Tech                         | Responsibility |
|------------------|------------------------------|----------------|
| **frontend**     | React + Vite, served by nginx | UI, routing, client-side auth state |
| **backend**      | Node + Express + Prisma       | API, auth, persistence, orchestration |
| **analytics**    | Python + FastAPI              | Statistical computation, chart rendering |
| **db**           | PostgreSQL                    | System of record |

The frontend only ever talks to the backend. The backend owns the database and is the only caller of the analytics service and OpenAI. This keeps secrets (DB credentials, OpenAI key) and the internal Python service off the public internet.

## Request lifecycle (example: "show my trends")

```
Browser  ──GET /api/analytics/trends──►  Express
                                          │ requireAuth (verify JWT)
                                          │ controller fetches matches via Prisma
                                          │ serializes stats
                                          ├──POST /analyze/trends──►  FastAPI
                                          │                          numpy polyfit per metric
                                          │                          classify improving/declining
                                          ◄──trends JSON─────────────┘
                                          │
Browser  ◄──{ success, data }─────────────┘
          Chart.js renders the trend line + slope
```

## Why a separate Python service

The brief calls for pandas, NumPy, and Matplotlib — and those are genuinely the right tools for regression fits, vectorized monthly group-bys, and PNG chart generation. Rather than awkwardly shelling out from Node or duplicating numeric logic in JS, the heavy analytics live in a focused FastAPI service with a typed request contract (Pydantic models). The Node API delegates via a thin HTTP client (`services/analyticsClient.js`).

Lightweight aggregates that power dashboard cards (season totals, averages) are computed directly in Node/Prisma — there's no point in a network hop for a sum. The split is deliberate: cheap rollups stay local, expensive statistics go to Python.

## Authentication design

A **two-token** strategy:

- **Access token** — JWT, 15-minute lifetime, carries `sub`, `role`, `email`. Sent as a bearer header. Held in memory on the client (a module variable in the axios layer), never persisted to `localStorage`, which keeps it out of reach of XSS.
- **Refresh token** — JWT, 7-day lifetime, delivered as an `httpOnly`, `SameSite=Lax` cookie scoped to `/api/auth`. The browser can't read it from JS; it's only ever sent back to the refresh endpoint.

On page load the client silently calls `/auth/refresh`; on a 401 the axios response interceptor transparently refreshes once and retries the original request, so sessions feel continuous without exposing long-lived credentials.

Roles (`ATHLETE`, `COACH`, `ADMIN`) are enforced server-side with a `requireRole(...)` middleware on every privileged route. The UI also hides links by role, but that's convenience — the server is the source of truth. Admins are provisioned manually (seed/DB), never via self-signup.

## Data model

Eight core models (see `backend/prisma/schema.prisma`):

- **User** — identity, role, password hash, reset-token fields, timestamps.
- **Profile** — 1:1 with User; name, sport, position, school, physical attributes.
- **Team / TeamMembership** — lightweight grouping so a coach can be linked to athletes.
- **Match** — one game; belongs to an athlete.
- **PlayerStatistic** — 1:1 with Match; the full stat line (goals, assists, minutes, passes, shots, tackles, rating, …).
- **AIConversation / AIMessage** — chat history for the AI coach, with token accounting.
- **SupportTicket / Message** — ticketing with status, priority, category, and a message thread.
- **Notification** — in-app notifications (used by support replies, extensible to AI/analytics).

Key relational choices: a `Match` and its `PlayerStatistic` are created together in one transaction (nested write) so a match never exists without its stats. Cascade deletes are set so removing a user or match cleans up dependent rows. Indexes are placed on the hot query paths (`athleteId + matchDate`, ticket `status`, notification `userId + isRead`).

## Modular AI layer

The AI coach is intentionally factored into four files under `services/ai/`:

- **promptTemplates.js** — a base system prompt plus one focused prompt per intent. Tuning the coach's behavior never touches controller code.
- **contextBuilder.js** — pulls the athlete's last 10 matches and shapes them into a compact, LLM-friendly summary (season averages + recent match lines). Pure data-shaping, independently testable.
- **aiService.js** — assembles system prompt + context + history and calls OpenAI. Also generates conversation titles.
- **ai.controller.js** — persists both sides of the exchange and manages conversation lifecycle.

The user's message is saved **before** the OpenAI call so nothing is lost if the model call fails, and conversation history sent to the model is capped to control token cost and latency.

## Error handling & resilience

- A central Express error handler maps thrown `ApiError`s and known Prisma error codes (`P2002` unique, `P2025` not found) to consistent HTTP responses; unexpected errors are logged and returned as a generic 500.
- `asyncHandler` wraps every async controller so rejected promises reach the handler instead of crashing the process.
- The server installs `SIGINT`/`SIGTERM` handlers that drain connections and disconnect Prisma before exit — important for clean container restarts.
- Rate limiting is layered: a general API limit, a stricter auth limit, and a per-user AI limit.

## Deployment topology

Locally, `docker compose up` builds all four services on one network. For production, each service is an independent container:

- **frontend** → any static/CDN host or the nginx image behind a load balancer.
- **backend** → a container platform (Render, Railway, Fly, ECS, etc.); run `prisma migrate deploy` as a release step, then `node src/server.js`.
- **analytics** → same platform, private networking only; the backend reaches it via `ANALYTICS_SERVICE_URL`.
- **db** → a managed Postgres (Neon, Supabase, RDS).

Horizontal scaling is straightforward because the backend is stateless (no server-side sessions — all auth state is in the JWT/cookie).
