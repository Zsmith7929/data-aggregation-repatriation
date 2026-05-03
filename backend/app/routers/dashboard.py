import sqlite3
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query

from ..db import get_db
from ..models import KPIResponse, TopViolation, SystemHealth

router = APIRouter()


def _delta_pct(curr: int, prev: int) -> float:
    if prev == 0:
        return 100.0 if curr > 0 else 0.0
    return round(((curr - prev) / prev) * 100, 1)


@router.get("/dashboard/kpis", response_model=KPIResponse)
def kpis(period_days: int = Query(30, ge=1, le=365), db: sqlite3.Connection = Depends(get_db)):
    now = datetime.now(timezone.utc)
    cutoff = (now - timedelta(days=period_days)).isoformat()
    prev_cutoff = (now - timedelta(days=period_days * 2)).isoformat()

    arrests_curr = db.execute("SELECT COUNT(*) FROM Mark43_Arrests WHERE arrest_date >= ?", (cutoff,)).fetchone()[0]
    arrests_prev = db.execute(
        "SELECT COUNT(*) FROM Mark43_Arrests WHERE arrest_date >= ? AND arrest_date < ?",
        (prev_cutoff, cutoff),
    ).fetchone()[0]
    citations_curr = db.execute("SELECT COUNT(*) FROM Crossroads_Citations WHERE citation_date >= ?", (cutoff,)).fetchone()[0]
    citations_prev = db.execute(
        "SELECT COUNT(*) FROM Crossroads_Citations WHERE citation_date >= ? AND citation_date < ?",
        (prev_cutoff, cutoff),
    ).fetchone()[0]

    videos_curr = db.execute("SELECT COUNT(*) FROM Evidence_Video_Metadata WHERE upload_date >= ?", (cutoff,)).fetchone()[0]
    compliance = min(100, round((videos_curr / max(1, arrests_curr)) * 100))

    hotlist_count = db.execute(
        "SELECT COUNT(DISTINCT vehicle_id) FROM FLOCK_Scans WHERE hit_type != 'none' AND scan_timestamp >= ?",
        (cutoff,),
    ).fetchone()[0]

    top_v_rows = db.execute(
        "SELECT violation_type, COUNT(*) as c FROM Crossroads_Citations WHERE citation_date >= ? GROUP BY violation_type ORDER BY c DESC LIMIT 5",
        (cutoff,),
    ).fetchall()
    top_violations = [TopViolation(label=r["violation_type"], count=r["c"]) for r in top_v_rows]

    return KPIResponse(
        arrests_30d=arrests_curr,
        arrests_30d_delta=_delta_pct(arrests_curr, arrests_prev),
        citations_30d=citations_curr,
        citations_30d_delta=_delta_pct(citations_curr, citations_prev),
        bodycam_compliance_pct=compliance,
        hotlist_count=hotlist_count,
        top_violations=top_violations,
        system_health=SystemHealth(),
    )
