# API Reference

Base URL: `http://localhost:5000/api`

All responses share an envelope:

```json
{ "success": true,  "data": { ... } }
{ "success": false, "message": "Human-readable error", "errors": { "field": ["..."] } }
```

Authenticated requests send `Authorization: Bearer <accessToken>`. The refresh token is delivered/consumed automatically via an httpOnly cookie scoped to `/api/auth`.

---

## Auth — `/api/auth`

| Method | Path                | Auth | Body                                              | Description |
|--------|---------------------|------|---------------------------------------------------|-------------|
| POST   | `/register`         | —    | `email, password, firstName, lastName, role?, sport?` | Create account (role limited to ATHLETE/COACH). Returns user + access token, sets refresh cookie. |
| POST   | `/login`            | —    | `email, password`                                 | Returns user + access token, sets refresh cookie. |
| POST   | `/refresh`          | cookie | —                                               | Issues a new access token from the refresh cookie. |
| POST   | `/logout`           | —    | —                                                 | Clears the refresh cookie. |
| POST   | `/forgot-password`  | —    | `email`                                           | Emails a reset link (generic response, no enumeration). |
| POST   | `/reset-password`   | —    | `token, password`                                 | Sets a new password from a valid reset token. |
| GET    | `/me`               | ✓    | —                                                 | Current user + profile. |

## Users — `/api/users`

| Method | Path             | Auth          | Description |
|--------|------------------|---------------|-------------|
| PATCH  | `/me/profile`    | ✓             | Update own profile fields. |
| PATCH  | `/me/password`   | ✓             | Change password (`currentPassword`, `newPassword`). |
| GET    | `/`              | COACH, ADMIN  | List/search users (`?role=&search=&page=&limit=`). |
| GET    | `/:id`           | COACH, ADMIN  | Single user public profile. |

## Matches — `/api/matches`

| Method | Path     | Auth | Description |
|--------|----------|------|-------------|
| POST   | `/`      | ✓    | Create a match + nested statistics. |
| GET    | `/`      | ✓    | List matches (`?athleteId=&from=&to=&limit=`; `athleteId` honored for coach/admin). |
| GET    | `/:id`   | ✓    | Single match with statistics. |
| PATCH  | `/:id`   | ✓    | Update match and/or its statistics. |
| DELETE | `/:id`   | ✓    | Delete a match. |

Athletes are always scoped to their own matches; coaches/admins may pass `athleteId`.

## Stats (fast aggregates) — `/api/stats`

| Method | Path        | Auth | Description |
|--------|-------------|------|-------------|
| GET    | `/summary`  | ✓    | Season totals, averages, pass accuracy, recent form. |
| GET    | `/monthly`  | ✓    | Per-month rollups. |

## Analytics (Python-backed) — `/api/analytics`

| Method | Path        | Auth         | Description |
|--------|-------------|--------------|-------------|
| GET    | `/trends`   | ✓            | Regression trend lines + improving/declining verdict per metric. |
| GET    | `/chart`    | ✓            | Base64 PNG chart for a metric (`?metric=`). |
| GET    | `/team`     | COACH, ADMIN | Aggregate team view for the coach. |
| POST   | `/compare`  | COACH, ADMIN | Compare players (`athleteIds: string[]`) → radar + form ranking. |
| POST   | `/report`   | COACH, ADMIN | Build an exportable report (`athleteId`). |

## AI Coach — `/api/ai`

| Method | Path                  | Auth | Description |
|--------|-----------------------|------|-------------|
| GET    | `/conversations`      | ✓    | List the user's conversations. |
| GET    | `/conversations/:id`  | ✓    | One conversation with messages. |
| POST   | `/chat`               | ✓    | Send a message (`conversationId?, intent?, message`). Creates a conversation on first send; replies grounded in player stats. |
| DELETE | `/conversations/:id`  | ✓    | Delete a conversation. |

`intent` ∈ `PERFORMANCE_ANALYSIS, TRAINING_PLAN, ENDURANCE, PASSING, SHOOTING, FITNESS, GENERAL`.

## Support — `/api/support`

| Method | Path                       | Auth | Description |
|--------|----------------------------|------|-------------|
| POST   | `/tickets`                 | ✓    | Create a ticket (`subject, category?, priority?, message`). |
| GET    | `/tickets`                 | ✓    | List own tickets (admins see all; `?status=`). |
| GET    | `/tickets/:id`             | ✓    | Ticket thread. |
| POST   | `/tickets/:id/messages`    | ✓    | Reply to a ticket. |
| PATCH  | `/tickets/:id`             | ADMIN | Update status/priority/assignee. |
| PATCH  | `/tickets/:id/close`       | ✓    | Close a ticket (owner or admin). |

## Admin — `/api/admin`

| Method | Path                    | Auth  | Description |
|--------|-------------------------|-------|-------------|
| GET    | `/overview`             | ADMIN | Platform usage metrics. |
| PATCH  | `/users/:id/role`       | ADMIN | Change a user's role. |
| PATCH  | `/users/:id/status`     | ADMIN | Enable/disable a user. |
| DELETE | `/users/:id`            | ADMIN | Delete a user. |
| GET    | `/support/tickets`      | ADMIN | All tickets (`?status=&priority=`). |

## Notifications — `/api/notifications`

| Method | Path           | Auth | Description |
|--------|----------------|------|-------------|
| GET    | `/`            | ✓    | Recent notifications. |
| PATCH  | `/:id/read`    | ✓    | Mark one read. |
| PATCH  | `/read-all`    | ✓    | Mark all read. |

## Analytics microservice (internal) — `http://localhost:8000`

Not public; called only by the Node API.

| Method | Path                | Description |
|--------|---------------------|-------------|
| POST   | `/analyze/trends`   | Per-metric regression trends + verdict. |
| POST   | `/analyze/monthly`  | Monthly aggregation. |
| POST   | `/analyze/compare`  | Multi-player comparison + form score. |
| POST   | `/analyze/chart`    | Base64 PNG chart for a metric. |
| POST   | `/analyze/report`   | Structured report payload + chart. |
| GET    | `/health`           | Liveness probe. |
