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

```bash
make install    # creates backend/.venv and runs npm install
make seed       # generates backend/data/concord_pd_dummy_data.db
make dev        # uvicorn (:8000) + next dev (:3000) in parallel
```

Open <http://localhost:3000>. Sign in with one of the demo accounts below.

Run tests: `make test` (59 backend pytest cases).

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

(Filled in during Phase H.)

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
