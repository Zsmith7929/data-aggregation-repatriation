import os
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import __version__
from .config import get_settings
from .routers import auth, search, person, vehicle, officer, flock, activity, dashboard, graph, export

settings = get_settings()
app = FastAPI(title="Concord PD Single Pane API", version=__version__)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(search.router, prefix="/api", tags=["search"])
app.include_router(person.router, prefix="/api", tags=["person"])
app.include_router(vehicle.router, prefix="/api", tags=["vehicle"])
app.include_router(officer.router, prefix="/api", tags=["officer"])
app.include_router(flock.router, prefix="/api", tags=["flock"])
app.include_router(activity.router, prefix="/api", tags=["activity"])
app.include_router(dashboard.router, prefix="/api", tags=["dashboard"])
app.include_router(graph.router, prefix="/api", tags=["graph"])
app.include_router(export.router, prefix="/api", tags=["export"])

GIT_SHA = os.getenv("GIT_SHA", "dev")
STARTED_AT = datetime.now(timezone.utc).isoformat()


@app.get("/api/health")
def health():
    return {"status": "ok", "version": __version__}


@app.get("/api/version")
def version():
    return {"commit": GIT_SHA, "started": STARTED_AT}
