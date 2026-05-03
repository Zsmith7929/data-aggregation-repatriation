import csv
import io
import sqlite3
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from ..db import get_db

router = APIRouter()


class ExportRequest(BaseModel):
    kind: str
    payload: dict[str, Any] = {}


def _csv_response(filename: str, rows: list[dict]) -> StreamingResponse:
    if not rows:
        rows = [{"empty": "no rows"}]
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=list(rows[0].keys()))
    writer.writeheader()
    writer.writerows(rows)
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/export/csv")
def export_csv(req: ExportRequest, db: sqlite3.Connection = Depends(get_db)):
    if req.kind == "search":
        q = req.payload.get("q", "")
        if not q:
            raise HTTPException(400, "search export requires payload.q")
        needle = f"%{q}%"
        rows: list[dict] = []
        for r in db.execute(
            "SELECT id, first_name, last_name, dob FROM Persons WHERE first_name LIKE ? OR last_name LIKE ?",
            (needle, needle),
        ).fetchall():
            rows.append({
                "type": "person", "id": r["id"],
                "label": f"{r['first_name']} {r['last_name']}", "date": r["dob"], "source": "internal",
            })
        for r in db.execute(
            "SELECT id, license_plate, make, model, year FROM Vehicles WHERE license_plate LIKE ? OR make LIKE ? OR model LIKE ?",
            (needle, needle, needle),
        ).fetchall():
            rows.append({
                "type": "vehicle", "id": r["id"],
                "label": f"{r['license_plate']} ({r['year']} {r['make']} {r['model']})", "date": "", "source": "dmv",
            })
        for r in db.execute(
            "SELECT id, violation_type, location, citation_date FROM Crossroads_Citations WHERE violation_type LIKE ? OR location LIKE ?",
            (needle, needle),
        ).fetchall():
            rows.append({
                "type": "citation", "id": r["id"],
                "label": f"{r['violation_type']} - {r['location']}", "date": r["citation_date"], "source": "crossroads",
            })
        for r in db.execute(
            "SELECT id, offense_code, narrative, arrest_date FROM Mark43_Arrests WHERE narrative LIKE ? OR offense_code LIKE ?",
            (needle, needle),
        ).fetchall():
            rows.append({
                "type": "arrest", "id": r["id"],
                "label": f"{r['offense_code']} - {r['narrative'][:80]}", "date": r["arrest_date"], "source": "mark43",
            })
        return _csv_response(f"search-{q}.csv", rows)

    if req.kind == "person_timeline":
        pid = req.payload.get("person_id")
        if pid is None:
            raise HTTPException(400, "person_timeline export requires payload.person_id")
        if not db.execute("SELECT 1 FROM Persons WHERE id=?", (pid,)).fetchone():
            raise HTTPException(404, "Person not found")

        officers = {r["id"]: f"{r['first_name']} {r['last_name']}" for r in db.execute("SELECT * FROM Officers").fetchall()}
        vehicles = {r["id"]: r["license_plate"] for r in db.execute("SELECT * FROM Vehicles").fetchall()}
        rows: list[dict] = []
        for r in db.execute("SELECT * FROM Mark43_Arrests WHERE person_id=?", (pid,)).fetchall():
            rows.append({
                "date": r["arrest_date"], "type": "arrest", "source": "mark43",
                "detail": f"{r['offense_code']} - {r['narrative']}",
                "officer": officers.get(r["officer_id"], ""), "vehicle": "",
            })
        for r in db.execute("SELECT * FROM Crossroads_Citations WHERE person_id=?", (pid,)).fetchall():
            rows.append({
                "date": r["citation_date"], "type": "citation", "source": "crossroads",
                "detail": f"{r['violation_type']} on {r['location']}",
                "officer": officers.get(r["officer_id"], ""), "vehicle": vehicles.get(r["vehicle_id"], ""),
            })
        # FLOCK on this person's vehicles
        v_ids = [c["vehicle_id"] for c in db.execute(
            "SELECT DISTINCT vehicle_id FROM Crossroads_Citations WHERE person_id=?", (pid,)
        ).fetchall()]
        if v_ids:
            placeholders = ",".join("?" * len(v_ids))
            for r in db.execute(
                f"SELECT * FROM FLOCK_Scans WHERE vehicle_id IN ({placeholders})", v_ids
            ).fetchall():
                rows.append({
                    "date": r["scan_timestamp"], "type": "flock_scan", "source": "flock",
                    "detail": f"{r['hit_type']} hit at {r['camera']}",
                    "officer": "", "vehicle": vehicles.get(r["vehicle_id"], ""),
                })
        rows.sort(key=lambda x: x["date"], reverse=True)
        return _csv_response(f"person-{pid}-timeline.csv", rows)

    raise HTTPException(400, f"Unknown export kind: {req.kind}")
