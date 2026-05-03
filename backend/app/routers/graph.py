import re
import sqlite3

from fastapi import APIRouter, Depends, HTTPException

from ..db import get_db
from ..models import GraphResponse, GraphNode, GraphEdge
from ._helpers import person_out

router = APIRouter()

_NON_WORD = re.compile(r"\W+")


@router.get("/graph/person/{person_id}", response_model=GraphResponse)
def graph_person(person_id: int, db: sqlite3.Connection = Depends(get_db)):
    p_row = db.execute("SELECT * FROM Persons WHERE id=?", (person_id,)).fetchone()
    if not p_row:
        raise HTTPException(404, "Person not found")
    person = person_out(p_row)

    nodes: list[GraphNode] = []
    edges: list[GraphEdge] = []

    person_node_id = f"person_{person.id}"
    nodes.append(GraphNode(
        id=person_node_id,
        label=f"{person.first_name} {person.last_name}",
        type="Person",
        primary=True,
    ))

    citations = db.execute(
        "SELECT * FROM Crossroads_Citations WHERE person_id=? ORDER BY id", (person_id,)
    ).fetchall()
    arrests = db.execute(
        "SELECT * FROM Mark43_Arrests WHERE person_id=? ORDER BY id", (person_id,)
    ).fetchall()
    vehicles_by_id = {r["id"]: r for r in db.execute("SELECT * FROM Vehicles").fetchall()}
    officers_by_id = {r["id"]: r for r in db.execute("SELECT * FROM Officers").fetchall()}

    seen_v: set[str] = set()
    seen_loc: set[str] = set()
    seen_o: set[str] = set()

    # Vehicles + Locations from citations
    for c in citations:
        v = vehicles_by_id.get(c["vehicle_id"])
        if v is None:
            continue
        v_id = f"vehicle_{v['id']}"
        if v_id not in seen_v:
            nodes.append(GraphNode(
                id=v_id,
                label=v["license_plate"],
                sublabel=f"{v['make']} {v['model']}",
                type="Vehicle",
            ))
            seen_v.add(v_id)
        edges.append(GraphEdge(source=person_node_id, target=v_id, label="cited in"))

        loc = c["location"]
        loc_id = "location_" + _NON_WORD.sub("_", loc or "")
        if loc_id not in seen_loc:
            nodes.append(GraphNode(id=loc_id, label=loc, type="Location"))
            seen_loc.add(loc_id)
        edges.append(GraphEdge(source=person_node_id, target=loc_id, label="cited at"))

    # Officers from arrests
    for a in arrests:
        o = officers_by_id.get(a["officer_id"])
        if o is None:
            continue
        o_id = f"officer_{o['id']}"
        if o_id not in seen_o:
            nodes.append(GraphNode(
                id=o_id,
                label=f"Ofc. {o['last_name']}",
                sublabel=o["badge_number"],
                type="Officer",
            ))
            seen_o.add(o_id)
        edges.append(GraphEdge(source=person_node_id, target=o_id, label="arrested by"))

    # Officers from citations
    for c in citations:
        o = officers_by_id.get(c["officer_id"])
        if o is None:
            continue
        o_id = f"officer_{o['id']}"
        if o_id not in seen_o:
            nodes.append(GraphNode(
                id=o_id,
                label=f"Ofc. {o['last_name']}",
                sublabel=o["badge_number"],
                type="Officer",
            ))
            seen_o.add(o_id)
        edges.append(GraphEdge(source=person_node_id, target=o_id, label="cited by"))

    # Associates: other persons co-arrested on the same DATE (YYYY-MM-DD), slice 0..4
    person_arrest_dates = [a["arrest_date"][:10] for a in arrests]
    if person_arrest_dates:
        unique_dates = list(set(person_arrest_dates))
        placeholders = ",".join("?" * len(unique_dates))
        co_rows = db.execute(
            f"""SELECT * FROM Mark43_Arrests
                WHERE person_id != ? AND substr(arrest_date, 1, 10) IN ({placeholders})
                ORDER BY id
                LIMIT 4""",
            (person_id, *unique_dates),
        ).fetchall()
        persons_by_id = {r["id"]: r for r in db.execute("SELECT * FROM Persons").fetchall()}
        for ar in co_rows:
            p = persons_by_id.get(ar["person_id"])
            if not p:
                continue
            a_node_id = f"assoc_{p['id']}"
            nodes.append(GraphNode(
                id=a_node_id,
                label=f"{p['first_name']} {p['last_name']}",
                sublabel="Associate",
                type="Associate",
            ))
            edges.append(GraphEdge(source=person_node_id, target=a_node_id, label="co-arrested"))

    # Flock: scans on this person's vehicles (from citations), slice 0..6, edge from vehicle
    person_vehicle_ids = list({c["vehicle_id"] for c in citations})
    if person_vehicle_ids:
        placeholders = ",".join("?" * len(person_vehicle_ids))
        flock_rows = db.execute(
            f"SELECT * FROM FLOCK_Scans WHERE vehicle_id IN ({placeholders}) ORDER BY id LIMIT 6",
            tuple(person_vehicle_ids),
        ).fetchall()
        for s in flock_rows:
            s_node_id = f"flock_{s['id']}"
            nodes.append(GraphNode(
                id=s_node_id,
                label=s["camera"] or "FLOCK",
                sublabel=s["hit_type"],
                type="Flock",
            ))
            edges.append(GraphEdge(
                source=f"vehicle_{s['vehicle_id']}", target=s_node_id, label="scanned"
            ))

    return GraphResponse(nodes=nodes, edges=edges, person=person)
