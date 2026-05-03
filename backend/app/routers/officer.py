import sqlite3
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..models import Officer360Response
from ._helpers import officer_out, arrest_out, citation_out, evidence_out, vehicle_out

router = APIRouter()


@router.get("/officer/{officer_id}/360", response_model=Officer360Response)
def officer_360(officer_id: int, db: sqlite3.Connection = Depends(get_db)):
    o_row = db.execute("SELECT * FROM Officers WHERE id=?", (officer_id,)).fetchone()
    if not o_row:
        raise HTTPException(404, "Officer not found")

    officers = {r["id"]: officer_out(r) for r in db.execute("SELECT * FROM Officers").fetchall()}
    vehicles = {r["id"]: vehicle_out(r) for r in db.execute("SELECT * FROM Vehicles").fetchall()}

    recent_arrests = [
        arrest_out(r, officer=officers.get(r["officer_id"]))
        for r in db.execute(
            "SELECT * FROM Mark43_Arrests WHERE officer_id=? ORDER BY arrest_date DESC LIMIT 30",
            (officer_id,),
        ).fetchall()
    ]
    citations = [
        citation_out(r, officer=officers.get(r["officer_id"]), vehicle=vehicles.get(r["vehicle_id"]))
        for r in db.execute(
            "SELECT * FROM Crossroads_Citations WHERE officer_id=? ORDER BY citation_date DESC LIMIT 30",
            (officer_id,),
        ).fetchall()
    ]
    evidence_videos = [
        evidence_out(r, officer=officers.get(r["officer_id"]))
        for r in db.execute(
            "SELECT * FROM Evidence_Video_Metadata WHERE officer_id=? ORDER BY upload_date DESC LIMIT 30",
            (officer_id,),
        ).fetchall()
    ]

    # Peer co-responders: other officers who arrested any person this officer arrested,
    # within 7 days of this officer's arrest.
    peer_rows = db.execute("""
        SELECT DISTINCT b.officer_id
        FROM Mark43_Arrests a
        JOIN Mark43_Arrests b ON a.person_id = b.person_id
        WHERE a.officer_id = ?
          AND b.officer_id != ?
          AND ABS(julianday(a.arrest_date) - julianday(b.arrest_date)) <= 7
    """, (officer_id, officer_id)).fetchall()
    peers = [officers[r["officer_id"]] for r in peer_rows if r["officer_id"] in officers]

    return Officer360Response(
        officer=officers[officer_id],
        recent_arrests=recent_arrests,
        citations=citations,
        evidence_videos=evidence_videos,
        peer_co_responders=peers,
    )
