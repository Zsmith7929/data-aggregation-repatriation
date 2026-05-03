# Concord PD — Single Pane

Unified intelligence platform for Concord Police Department, federating Mark43 (RMS), Crossroads (citations), FLOCK (ALPR), and Evidence.com (bodycam) into a single role-aware pane for officers, analysts, and command staff.

## Architecture

```
        ┌─────────────────────┐         ┌─────────────────────┐
        │  Next.js (App Router)│  HTTPS │  FastAPI            │
        │  AWS Amplify Hosting │ ─────► │  AWS App Runner     │
        │  - 5 persona routes  │  JWT   │  - 10 /api routers  │
        │  - JWT in localStorage│ Bearer│  - SQLite (baked)   │
        └─────────────────────┘         └─────────────────────┘
```

- **Frontend**: Next.js 16 App Router (TypeScript, no Tailwind — uses brand.css verbatim from the static design prototype). Deployed to AWS Amplify Hosting via push-to-deploy from `main`.
- **Backend**: FastAPI 0.115 + SQLite + python-jose JWT. Deployed to AWS App Runner from a Dockerfile. Seeded database (~250 persons, 50 officers, 600+ incidents) is baked into the image at `/app/data/concord_pd_dummy_data.db`.

## Quickstart (local development)

**Prerequisites:** Python 3.12+ (with `python3-venv`), Node 20+, npm, Docker (only for `docker build`).

```bash
npm install     # creates backend/.venv, installs Python + frontend deps, seeds DB (idempotent)
npm run dev     # spawns uvicorn (:8000) + next dev (:3000) and opens the browser
```

That's it. The `postinstall` hook handles the Python venv, `pip install -r backend/requirements.txt`, `cd frontend && npm install`, and `python -m seed --reset` if the DB doesn't exist yet. Re-running `npm install` is safe (every step is idempotent).

`npm run dev` orchestrates both servers via `concurrently` and uses `wait-on` + `open-cli` to launch <http://localhost:3000> in your default browser once the frontend is ready. Ctrl-C kills everything.

Other npm scripts:
```bash
npm run seed       # force-regenerate backend/data/concord_pd_dummy_data.db
npm run test       # run pytest (59 backend tests)
npm run smoke      # exercise all 12 API endpoints against the running backend
```

Sign in with one of the demo accounts below.

> **Alternate (Make-based) flow:** `make install && make seed && make dev` works too — same outcome, no browser auto-open.

## Demo Credentials

All passwords are `demo` in dev (override via env vars in production — see Deploy section).

| Username      | Password | Persona | Lands on   | Notes                      |
|---------------|----------|---------|------------|----------------------------|
| `ofc.okafor`  | `demo`   | officer | `/officer` | Patrol dashboard + omnibar |
| `a.chu`       | `demo`   | analyst | `/analyst` | Filter rail + link graph   |
| `capt.diaz`   | `demo`   | command | `/command` | KPIs + leaderboard + feed  |

## Deploy

### Backend → AWS App Runner

1. Push the repo to GitHub (e.g. `your-org/concord-single-pane`).
2. In AWS console, **App Runner → Create service**.
3. Source: GitHub repository, branch `main`, source directory `backend`.
4. Build settings: use `apprunner.yaml` from source.
5. Service settings:
   - Port: 8000
   - CPU: 1 vCPU, Memory: 2 GB (autoscale 1–2 instances)
   - Health check path: `/api/health`
6. Environment variables (override the placeholders in `apprunner.yaml`):
   - `JWT_SECRET` — generate a random 32-char string
   - `CORS_ORIGINS` — comma-separated Amplify URL(s), e.g. `https://main.d-AMPLIFY-ID.amplifyapp.com`
   - `DEMO_OFFICER_PW`, `DEMO_ANALYST_PW`, `DEMO_CAPTAIN_PW` — your chosen demo passwords
7. Deploy. Capture the public URL (e.g. `https://abcd1234.us-west-2.awsapprunner.com`) — you'll need it for the frontend env var.

> **Note:** The seeded SQLite DB ships inside the Docker image. Cold starts reset to baseline. To regenerate the seed without redeploying: connect via SSM session and run `python -m seed --reset` (or just trigger a redeploy).

### Frontend → AWS Amplify Hosting

1. In AWS console, **Amplify → New app → Host web app**.
2. Connect the same GitHub repo, branch `main`.
3. Detected framework: Next.js 16. Confirm.
4. Monorepo: set app root to `frontend`.
5. Build settings: Amplify auto-detects `amplify.yml` at repo root. Confirm.
6. Environment variables:
   - `NEXT_PUBLIC_API_BASE_URL` = the App Runner URL from step 7 above
7. Deploy. Capture the public Amplify URL (e.g. `https://main.d-AMPLIFY-ID.amplifyapp.com`).
8. **Important:** Go back to App Runner and update its `CORS_ORIGINS` env var to match the Amplify URL.

The full demo URL to share with the Captain is the Amplify URL.

## Demo Script

A 3-minute walkthrough hitting each persona. Pre-flight: app deployed at `https://main.<amplify-id>.amplifyapp.com`, three demo logins ready.

### Officer (45s) — "What's happening on my beat right now"

1. Sign in as `ofc.okafor` / `demo` → lands on `/officer`.
2. Show the **omnibar** at top — type `Hollander` and click the first result. EntityDetailModal pops with Damian Hollander's risk profile (2 active warrants, threat L3).
3. Scroll to the **beat map** — point out the FLOCK markers (fuchsia = warrant hits, red = stolen). Toggle the FLOCK layer button to show it's live.
4. Highlight the **live feed** — auto-polls `/api/activity/recent` every 30s; shows cross-system events (arrests, citations, FLOCK hits) with kind/source tags.
5. Highlight the **right rail** — Briefing card, Hot Plates (real warrant/stolen hits in last 7 days), 10-codes lookup.

### Analyst (60s) — "Build the picture across systems"

1. Sign out (top-right). Sign in as `a.chu` / `demo` → lands on `/analyst`.
2. Show the **filter rail** — date range / source checkboxes / charge dropdown. Run query (no-op in POC).
3. Click an arrest in the **results table** → loads the **link graph** for that person.
4. Show the graph — primary person node (filled violet), connected vehicles (sky-blue), citing officers, FLOCK scan nodes attached *to the vehicle, not the person* (point this out — "scanning happens on the plate, not the driver").
5. Pan/zoom the graph. Click any node → modal with details. Click `?` → keyboard shortcut help.

### Command (60s) — "What does this look like to leadership"

1. Sign out. Sign in as `capt.diaz` / `demo` → lands on `/command`.
2. **KPI row** — 30-day arrests/citations with deltas vs prior 30d, bodycam compliance %, hotlist count.
3. **Bar chart** — daily arrests vs citations across last 30 days. Point out trends.
4. **Donut chart** — top 5 violation types this period.
5. **Hotlist map** — warrants + stolen hits over last 7 days, geocoded.
6. **Officer leaderboard** — top 12 officers by combined arrest/citation count, with compliance % per officer.
7. **Sticky right rail** — live feed auto-pushes every 4.2s. Watch one new item appear.

### Hand-off line

> "And by the way — here are the keys: <Amplify URL>. Three accounts, password `demo`. Take it for a spin."

(Have the URL on a sticker / sticky note.)

## What's next (post-demo cleanup)

If the Captain greenlights this, near-term backlog:
1. Replace the baked-in seeded SQLite with a real Postgres on RDS (App Runner can already point at it via `CPD_DB_PATH`).
2. Wire actual ingestion adapters for Mark43 / Crossroads / FLOCK / Evidence.com (currently mocked).
3. Replace HS256 JWT + bcrypt with the city's SSO (OIDC).
4. Move auth to httpOnly cookies once frontend + backend share a domain (currently localStorage + Bearer header — fine for cross-origin POC).
5. Per-persona row-level permissions on the API (currently auth gates the React app, not individual endpoints).
6. Real bodycam evidence preview (currently a 📹 placeholder).

## Repo layout

```
backend/                # FastAPI app
  app/
    main.py             # entry, mounts 10 routers, CORS, /api/health, /api/version
    config.py           # pydantic-settings BaseSettings
    db.py               # sqlite connection helper
    models.py           # all pydantic response shapes
    routers/            # one file per resource
    seed/               # schema, curated, scale, users
  data/                 # seeded SQLite DB (committed for App Runner)
  tests/                # pytest, in-memory db fixture
  seed.py               # CLI: python -m seed --reset
  Dockerfile, apprunner.yaml, requirements.txt
frontend/               # Next.js 16 App Router
  app/                  # 5 persona routes + 3 dossier routes + login + landing
  components/           # AppBar, EntityDetailModal, TweaksPanel
  lib/                  # api client, types, auth context, format helpers, shortcuts
  public/               # logos
design/                 # source-of-truth static HTML prototype (DO NOT EDIT)
amplify.yml             # Amplify build spec
Makefile, dev.sh        # local-dev convenience
```
