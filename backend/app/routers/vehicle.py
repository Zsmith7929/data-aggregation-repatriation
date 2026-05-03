import sqlite3
from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..models import Vehicle360Response
from ._helpers import vehicle_out, citation_out, flock_out, person_out, arrest_out, officer_out

router = APIRouter()


@router.get("/vehicle/{vehicle_id}/360", response_model=Vehicle360Response)
def vehicle_360(vehicle_id: int, db: sqlite3.Connection = Depends(get_db)):
    v_row = db.execute("SELECT * FROM Vehicles WHERE id=?", (vehicle_id,)).fetchone()
    if not v_row:
        raise HTTPException(404, "Vehicle not found")

    # Pre-load officers + persons (small tables)
    officers = {r["id"]: officer_out(r) for r in db.execute("SELECT * FROM Officers").fetchall()}
    persons = {r["id"]: person_out(r) for r in db.execute("SELECT * FROM Persons").fetchall()}

    citations = [
        citation_out(r, officer=officers.get(r["officer_id"]), vehicle=vehicle_out(v_row))
        for r in db.execute(
            "SELECT * FROM Crossroads_Citations WHERE vehicle_id=? ORDER BY citation_date DESC",
            (vehicle_id,),
        ).fetchall()
    ]
    flock_scans = [
        flock_out(r, vehicle=vehicle_out(v_row))
        for r in db.execute(
            "SELECT * FROM FLOCK_Scans WHERE vehicle_id=? ORDER BY scan_timestamp DESC",
            (vehicle_id,),
        ).fetchall()
    ]
    cited_person_ids = {r["person_id"] for r in db.execute(
        "SELECT DISTINCT person_id FROM Crossroads_Citations WHERE vehicle_id=?",
        (vehicle_id,),
    ).fetchall()}
    person_list = [persons[pid] for pid in cited_person_ids if pid in persons]

    # Arrests involving this vehicle: arrests of any person who was cited driving this vehicle.
    # SQLite doesn't have a direct vehicle->arrest link; we approximate via the cited persons.
    arrests = []
    if cited_person_ids:
        placeholders = ",".join("?" * len(cited_person_ids))
        arrests = [
            arrest_out(r, officer=officers.get(r["officer_id"]))
            for r in db.execute(
                f"SELECT * FROM Mark43_Arrests WHERE person_id IN ({placeholders}) ORDER BY arrest_date DESC LIMIT 20",
                tuple(cited_person_ids),
            ).fetchall()
        ]

    stolen_flag = any(s.hit_type == "stolen" for s in flock_scans)

    return Vehicle360Response(
        vehicle=vehicle_out(v_row),
        citations=citations,
        flock_scans=flock_scans,
        persons=person_list,
        arrests=arrests,
        stolen_flag=stolen_flag,
    )
