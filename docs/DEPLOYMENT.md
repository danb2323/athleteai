# Deployment

AthleteAI is three stateless services plus a managed database. Any container platform works; this guide uses a common split: managed Postgres, two backend-style services (API + analytics) on a PaaS, and the SPA on a static host or as an nginx container.

## Environment variables

### Backend (`backend/.env`)
| Variable | Notes |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | default `5000` |
| `CLIENT_URL` | the frontend origin (for CORS + reset links) |
| `DATABASE_URL` | managed Postgres connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | long random strings, **different** from each other |
| `JWT_ACCESS_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` | e.g. `15m` / `7d` |
| `OPENAI_API_KEY` | required for the AI coach |
| `OPENAI_MODEL` | e.g. `gpt-4o-mini` |
| `ANALYTICS_SERVICE_URL` | internal URL of the analytics service |
| `SMTP_*`, `EMAIL_FROM` | optional; without SMTP, reset links are logged to stdout |

Generate secrets with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### Analytics (`analytics-service/.env`)
| Variable | Notes |
|---|---|
| `ALLOWED_ORIGINS` | comma-separated; include the backend's origin |

### Frontend (`frontend/.env`)
| Variable | Notes |
|---|---|
| `VITE_API_URL` | public API base, e.g. `https://api.yourdomain.com/api` (baked in at build time) |

## Step-by-step

### 1. Provision Postgres
Create a managed Postgres database (Neon, Supabase, Railway, RDS). Copy its connection string into the backend's `DATABASE_URL`.

### 2. Deploy the analytics service
Deploy `analytics-service/` (its Dockerfile runs `uvicorn app:app --host 0.0.0.0 --port 8000`). Keep it on private networking if the platform supports it — it has no auth of its own and should not be public. Note its internal URL.

### 3. Deploy the backend
Deploy `backend/`. Set all environment variables, including `ANALYTICS_SERVICE_URL` pointing at step 2.

Run database migrations as a **release/start step** (the provided Dockerfile already does `npx prisma migrate deploy` before booting):
```bash
npx prisma migrate deploy
```
Optionally seed demo data once:
```bash
npm run seed
```

### 4. Deploy the frontend
Set `VITE_API_URL` to the public backend URL, then either:
- **Static host** (Vercel, Netlify, Cloudflare Pages): build with `npm run build` and serve `dist/`. Add a SPA rewrite so all routes fall back to `index.html`.
- **nginx container**: the provided `frontend/Dockerfile` builds the SPA and serves it with `nginx.conf` (SPA fallback + `/api` proxy already configured).

### 5. Verify
- `GET https://<backend>/api/health` → `{ "success": true, "status": "ok" }`
- `GET https://<analytics>/health` → `{ "status": "ok" }`
- Load the frontend, register an account, log a match, open the AI coach.

## Production checklist

- [ ] `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are unique, long, and stored as platform secrets (never committed).
- [ ] `DATABASE_URL` uses SSL (`?sslmode=require` on most managed providers).
- [ ] `CLIENT_URL` exactly matches the deployed frontend origin (CORS + cookie behavior depend on it).
- [ ] The refresh cookie is `Secure` in production — this happens automatically when `NODE_ENV=production`.
- [ ] The analytics service is not exposed publicly.
- [ ] `prisma migrate deploy` (not `migrate dev`) is used in production.
- [ ] An OpenAI usage limit/budget is set on the API key.
- [ ] HTTPS is terminated in front of every public service.

## Scaling notes

The backend holds no server-side session state — all auth state lives in the JWT and the refresh cookie — so it scales horizontally by simply running more instances behind a load balancer. The analytics service is likewise stateless and database-free, so it scales independently based on analytics load. The database is the single stateful component; use connection pooling (the provided shared Prisma client avoids connection exhaustion) and a managed provider's read replicas if read load grows.
