import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query

from ..db import get_db
from ..models import FlockListResponse
from ._helpers import flock_out, vehicle_out

router = APIRouter()


@router.get("/flock/scans", response_model=FlockListResponse)
def flock_scans(
    hit_type: Optional[str] = Query(None),
    days: Optional[int] = Query(None, ge=1, le=365),
    limit: int = Query(200, ge=1, le=1000),
    db: sqlite3.Connection = Depends(get_db),
):
    sql = "SELECT * FROM FLOCK_Scans WHERE 1=1"
    params: list = []
    if hit_type:
        sql += " AND hit_type = ?"
        params.append(hit_type)
    if days:
        cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
        sql += " AND scan_timestamp >= ?"
        params.append(cutoff)
    sql += " ORDER BY scan_timestamp DESC LIMIT ?"
    params.append(limit)

    vehicles = {r["id"]: vehicle_out(r) for r in db.execute("SELECT * FROM Vehicles").fetchall()}
    scans = [
        flock_out(r, vehicle=vehicles.get(r["vehicle_id"]))
        for r in db.execute(sql, params).fetchall()
    ]
    return FlockListResponse(scans=scans)
