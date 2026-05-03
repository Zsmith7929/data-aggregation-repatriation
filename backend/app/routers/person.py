import json
import sqlite3

from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..models import (
    Person360Response, PersonOut, OfficerOut, VehicleOut,
    TimelineArrest, TimelineCitation, TimelineFlock, TimelineEvidence, TimelineEvent,
)

router = APIRouter()


def _person_out(row) -> PersonOut:
    return PersonOut(
        id=row["id"],
        first_name=row["first_name"],
        last_name=row["last_name"],
        dob=row["dob"],
        address=row["address"],
        warrants=json.loads(row["warrants"] or "[]"),
        aliases=json.loads(row["aliases"] or "[]"),
        threat_level=row["threat_level"] or 1,
    )


def _officer_out(row) -> OfficerOut:
    return OfficerOut(
        id=row["id"],
        first_name=row["first_name"],
        last_name=row["last_name"],
        badge_number=row["badge_number"],
    )


def _vehicle_out(row) -> VehicleOut:
    return VehicleOut(
        id=row["id"],
        license_plate=row["license_plate"],
        make=row["make"],
        model=row["model"],
        year=row["year"],
        color=row["color"],
    )


@router.get("/person/{person_id}/360", response_model=Person360Response)
def person_360(person_id: int, db: sqlite3.Connection = Depends(get_db)):
    person_row = db.execute(
        "SELECT * FROM Persons WHERE id=?", (person_id,)
    ).fetchone()
    if not person_row:
        raise HTTPException(404, "Person not found")

    # Pre-load related officers + vehicles for embedded enrichment
    officers = {
        r["id"]: _officer_out(r)
        for r in db.execute("SELECT * FROM Officers").fetchall()
    }
    vehicles = {
        r["id"]: _vehicle_out(r)
        for r in db.execute("SELECT * FROM Vehicles").fetchall()
    }

    timeline: list[TimelineEvent] = []

    for r in db.execute(
        "SELECT * FROM Mark43_Arrests WHERE person_id=?", (person_id,)
    ).fetchall():
        timeline.append(TimelineArrest(
            id=r["id"], person_id=r["person_id"], officer_id=r["officer_id"],
            arrest_date=r["arrest_date"], narrative=r["narrative"], offense_code=r["offense_code"],
            officer=officers.get(r["officer_id"]),
            timestamp=r["arrest_date"],
        ))

    for r in db.execute(
        "SELECT * FROM Crossroads_Citations WHERE person_id=?", (person_id,)
    ).fetchall():
        timeline.append(TimelineCitation(
            id=r["id"], person_id=r["person_id"], vehicle_id=r["vehicle_id"], officer_id=r["officer_id"],
            citation_date=r["citation_date"], violation_type=r["violation_type"], location=r["location"],
            officer=officers.get(r["officer_id"]),
            vehicle=vehicles.get(r["vehicle_id"]),
            timestamp=r["citation_date"],
        ))

    # FLOCK scans for vehicles linked to this person via citations
    person_vehicle_ids = [
        r[0] for r in db.execute(
            "SELECT DISTINCT vehicle_id FROM Crossroads_Citations WHERE person_id=?",
            (person_id,),
        ).fetchall()
    ]
    if person_vehicle_ids:
        placeholders = ",".join("?" * len(person_vehicle_ids))
        for r in db.execute(
            f"SELECT * FROM FLOCK_Scans WHERE vehicle_id IN ({placeholders})",
            person_vehicle_ids,
        ).fetchall():
            timeline.append(TimelineFlock(
                id=r["id"], vehicle_id=r["vehicle_id"], scan_timestamp=r["scan_timestamp"],
                lat=r["lat"], lng=r["lng"], hit_type=r["hit_type"], camera=r["camera"],
                vehicle=vehicles.get(r["vehicle_id"]),
                timestamp=r["scan_timestamp"],
            ))

    # Evidence videos linked to this person's arrests
    person_arrest_ids = [
        r[0] for r in db.execute(
            "SELECT id FROM Mark43_Arrests WHERE person_id=?", (person_id,)
        ).fetchall()
    ]
    if person_arrest_ids:
        placeholders = ",".join("?" * len(person_arrest_ids))
        for r in db.execute(
            f"SELECT * FROM Evidence_Video_Metadata WHERE arrest_id IN ({placeholders})",
            person_arrest_ids,
        ).fetchall():
            timeline.append(TimelineEvidence(
                id=r["id"], arrest_id=r["arrest_id"], officer_id=r["officer_id"],
                duration_seconds=r["duration_seconds"], upload_date=r["upload_date"],
                thumbnail_url=r["thumbnail_url"],
                officer=officers.get(r["officer_id"]),
                timestamp=r["upload_date"],
            ))

    timeline.sort(key=lambda e: e.timestamp, reverse=True)
    return Person360Response(person=_person_out(person_row), timeline=timeline)
