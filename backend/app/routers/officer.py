import sqlite3
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..models import Officer360Response, OfficerActivityResponse, OfficerActivityRow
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


@router.get("/analytics/officer-activity", response_model=OfficerActivityResponse)
def officer_activity(period_days: int = 30, db: sqlite3.Connection = Depends(get_db)):
    cutoff = (datetime.now(timezone.utc) - timedelta(days=period_days)).isoformat()
    rows = db.execute("""
        SELECT
            o.id, o.first_name, o.last_name, o.badge_number,
            (SELECT COUNT(*) FROM Mark43_Arrests a WHERE a.officer_id = o.id AND a.arrest_date >= ?) AS arrests,
            (SELECT COUNT(*) FROM Crossroads_Citations c WHERE c.officer_id = o.id AND c.citation_date >= ?) AS citations,
            (SELECT COUNT(*) FROM Evidence_Video_Metadata e WHERE e.officer_id = o.id AND e.upload_date >= ?) AS videos
        FROM Officers o
    """, (cutoff, cutoff, cutoff)).fetchall()

    out: list[OfficerActivityRow] = []
    for r in rows:
        compliance = min(100, round((r["videos"] / max(1, r["arrests"])) * 100))
        out.append(OfficerActivityRow(
            id=r["id"], first_name=r["first_name"], last_name=r["last_name"], badge_number=r["badge_number"],
            arrests=r["arrests"], citations=r["citations"], videos=r["videos"], compliance=compliance,
        ))
    out.sort(key=lambda r: r.arrests + r.citations, reverse=True)
    return OfficerActivityResponse(officer_activity=out)
