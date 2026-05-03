import json
import sqlite3

from fastapi import APIRouter, Depends, Query

from ..db import get_db
from ..models import (
    SearchResponse, SearchResult,
    SearchResultPerson, SearchResultVehicle, SearchResultCitation, SearchResultArrest,
)

router = APIRouter()


@router.get("/search", response_model=SearchResponse)
def search(q: str = Query(..., min_length=1), db: sqlite3.Connection = Depends(get_db)):
    needle = f"%{q}%"
    results: list[SearchResult] = []

    # Persons — match on first/last name
    for row in db.execute(
        "SELECT id, first_name, last_name, dob, warrants FROM Persons WHERE first_name LIKE ? OR last_name LIKE ?",
        (needle, needle),
    ).fetchall():
        warrants = json.loads(row["warrants"] or "[]")
        results.append(SearchResultPerson(
            id=row["id"],
            name=f"{row['first_name']} {row['last_name']}",
            dob=row["dob"],
            warrants_count=len(warrants),
        ))

    # Vehicles — match on plate, make, model
    for row in db.execute(
        "SELECT id, license_plate, make, model, year, color FROM Vehicles WHERE license_plate LIKE ? OR make LIKE ? OR model LIKE ?",
        (needle, needle, needle),
    ).fetchall():
        results.append(SearchResultVehicle(
            id=row["id"],
            license_plate=row["license_plate"],
            details=f"{row['year']} {row['make']} {row['model']}",
            color=row["color"],
        ))

    # Citations — match on violation_type or location
    for row in db.execute(
        "SELECT id, violation_type, location, citation_date FROM Crossroads_Citations WHERE violation_type LIKE ? OR location LIKE ?",
        (needle, needle),
    ).fetchall():
        results.append(SearchResultCitation(
            id=row["id"],
            violation_type=row["violation_type"],
            location=row["location"],
            date=row["citation_date"],
        ))

    # Arrests — match on narrative or offense_code
    for row in db.execute(
        "SELECT id, offense_code, narrative, arrest_date FROM Mark43_Arrests WHERE narrative LIKE ? OR offense_code LIKE ?",
        (needle, needle),
    ).fetchall():
        results.append(SearchResultArrest(
            id=row["id"],
            offense_code=row["offense_code"],
            narrative=row["narrative"],
            date=row["arrest_date"],
        ))

    return SearchResponse(results=results)
