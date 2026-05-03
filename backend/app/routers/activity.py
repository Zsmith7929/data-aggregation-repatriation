import sqlite3
from fastapi import APIRouter, Depends, Query

from ..db import get_db
from ..models import ActivityRecentItem, ActivityRecentResponse
from ._helpers import person_out, officer_out, vehicle_out

router = APIRouter()


@router.get("/activity/recent", response_model=ActivityRecentResponse)
def activity_recent(
    limit: int = Query(50, ge=1, le=500),
    db: sqlite3.Connection = Depends(get_db),
):
    persons = {r["id"]: person_out(r) for r in db.execute("SELECT * FROM Persons").fetchall()}
    officers = {r["id"]: officer_out(r) for r in db.execute("SELECT * FROM Officers").fetchall()}
    vehicles = {r["id"]: vehicle_out(r) for r in db.execute("SELECT * FROM Vehicles").fetchall()}

    items: list[ActivityRecentItem] = []

    # Pull recent of each type — over-fetch then merge-sort.
    pull = max(limit, 100)

    for r in db.execute(
        f"SELECT * FROM Mark43_Arrests ORDER BY arrest_date DESC LIMIT {pull}"
    ).fetchall():
        subj = persons.get(r["person_id"])
        items.append(ActivityRecentItem(
            kind="arrest", source="mark43", timestamp=r["arrest_date"],
            subject=subj, officer=officers.get(r["officer_id"]), vehicle=None,
            detail=f"{r['offense_code']}" + (f" — {subj.last_name}" if subj else ""),
        ))

    for r in db.execute(
        f"SELECT * FROM Crossroads_Citations ORDER BY citation_date DESC LIMIT {pull}"
    ).fetchall():
        subj = persons.get(r["person_id"])
        veh = vehicles.get(r["vehicle_id"])
        items.append(ActivityRecentItem(
            kind="citation", source="crossroads", timestamp=r["citation_date"],
            subject=subj, officer=officers.get(r["officer_id"]), vehicle=veh,
            detail=f"{r['violation_type']} on {r['location']}",
        ))

    for r in db.execute(
        f"SELECT * FROM FLOCK_Scans WHERE hit_type != 'none' ORDER BY scan_timestamp DESC LIMIT {pull}"
    ).fetchall():
        veh = vehicles.get(r["vehicle_id"])
        plate = veh.license_plate if veh else "unknown"
        items.append(ActivityRecentItem(
            kind="flock_scan", source="flock", timestamp=r["scan_timestamp"],
            subject=None, officer=None, vehicle=veh,
            detail=f"{r['hit_type']} hit on plate {plate}",
        ))

    items.sort(key=lambda x: x.timestamp, reverse=True)
    return ActivityRecentResponse(items=items[:limit])
