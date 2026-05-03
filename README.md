# Concord PD — Single Pane

A unified investigative workspace for the Concord Police Department, surfacing person-360 views, officer activity, and entity relationships across previously siloed systems.

## Overview

TBD — this POC demonstrates a single-pane interface backed by a FastAPI service and a Next.js (App Router) frontend. The backend aggregates dummy data from multiple legacy sources (Crossroads citations, RMS arrests, CAD calls, and more) and exposes a small REST API. The frontend ports the static design prototype into a live, interactive application.

## Quickstart

```
make install && make seed && make dev
```

This installs Python and Node dependencies, seeds the local SQLite database, and runs the backend (port 8000) and frontend (port 3000) in parallel.

## Demo Credentials

TBD — populated in Phase G (auth).

| Role | Username | Password |
| ---- | -------- | -------- |
| TBD  | TBD      | TBD      |

## Deploy

TBD — backend deploys to AWS App Runner; frontend deploys to AWS Amplify.

- Backend (App Runner): TBD
- Frontend (Amplify): TBD

## Demo Script

TBD — populated in Phase H. Will include the suggested click-through path for a 5-minute walkthrough.
