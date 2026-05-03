import sqlite3
from fastapi import FastAPI, Depends, Query
from typing import List, Dict, Any

app = FastAPI(title="Concord PD Dummy Data API")

DB_NAME = 'concord_pd_dummy_data.db'

def get_db():
    conn = sqlite3.connect(DB_NAME, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

@app.get("/api/search")
def global_search(q: str = Query(..., min_length=1), db: sqlite3.Connection = Depends(get_db)):
    results = []
    
    # Search Persons
    cur = db.execute("SELECT id, first_name, last_name FROM Persons WHERE first_name LIKE ? OR last_name LIKE ?", (f'%{q}%', f'%{q}%'))
    for row in cur.fetchall():
        results.append({"type": "person", "id": row["id"], "name": f"{row['first_name']} {row['last_name']}"})
        
    # Search Vehicles
    cur = db.execute("SELECT id, license_plate, make, model FROM Vehicles WHERE license_plate LIKE ? OR make LIKE ? OR model LIKE ?", (f'%{q}%', f'%{q}%', f'%{q}%'))
    for row in cur.fetchall():
        results.append({"type": "vehicle", "id": row["id"], "license_plate": row["license_plate"], "details": f"{row['make']} {row['model']}"})
        
    # Search Citations
    cur = db.execute("SELECT id, violation_type, location, citation_date FROM Crossroads_Citations WHERE violation_type LIKE ? OR location LIKE ?", (f'%{q}%', f'%{q}%'))
    for row in cur.fetchall():
        results.append({"type": "citation", "id": row["id"], "violation_type": row["violation_type"], "location": row["location"], "date": row["citation_date"]})
        
    # Search Arrests
    cur = db.execute("SELECT id, narrative, offense_code, arrest_date FROM Mark43_Arrests WHERE narrative LIKE ? OR offense_code LIKE ?", (f'%{q}%', f'%{q}%'))
    for row in cur.fetchall():
        results.append({"type": "arrest", "id": row["id"], "offense_code": row["offense_code"], "narrative": row["narrative"], "date": row["arrest_date"]})
        
    return {"results": results}

@app.get("/api/person/{person_id}/360")
def get_person_360(person_id: int, db: sqlite3.Connection = Depends(get_db)):
    events = []
    
    # Arrests
    cur = db.execute("SELECT * FROM Mark43_Arrests WHERE person_id = ?", (person_id,))
    for row in cur.fetchall():
        event = dict(row)
        event["event_type"] = "arrest"
        event["timestamp"] = event.pop("arrest_date")
        events.append(event)
        
    # Citations
    cur = db.execute("SELECT * FROM Crossroads_Citations WHERE person_id = ?", (person_id,))
    for row in cur.fetchall():
        event = dict(row)
        event["event_type"] = "citation"
        event["timestamp"] = event.pop("citation_date")
        events.append(event)
        
    # FLOCK Scans (via vehicles involved in citations)
    cur = db.execute("""
        SELECT f.* 
        FROM FLOCK_Scans f
        JOIN Crossroads_Citations c ON f.vehicle_id = c.vehicle_id
        WHERE c.person_id = ?
    """, (person_id,))
    # Avoid duplicate scans if a person had multiple citations in the same vehicle
    seen_scans = set()
    for row in cur.fetchall():
        if row["id"] not in seen_scans:
            seen_scans.add(row["id"])
            event = dict(row)
            event["event_type"] = "flock_scan"
            event["timestamp"] = event.pop("scan_timestamp")
            events.append(event)
            
    # Evidence Video Metadata (via arrests)
    cur = db.execute("""
        SELECT e.*
        FROM Evidence_Video_Metadata e
        JOIN Mark43_Arrests a ON e.arrest_id = a.id
        WHERE a.person_id = ?
    """, (person_id,))
    for row in cur.fetchall():
        event = dict(row)
        event["event_type"] = "evidence_video"
        event["timestamp"] = event.pop("upload_date")
        events.append(event)
        
    # Sort by timestamp descending
    events.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    
    # Get person info
    person_cur = db.execute("SELECT * FROM Persons WHERE id = ?", (person_id,))
    person = person_cur.fetchone()
    
    if not person:
        return {"error": "Person not found"}
        
    return {
        "person": dict(person),
        "timeline": events
    }

@app.get("/api/analytics/officer-activity")
def get_officer_activity(db: sqlite3.Connection = Depends(get_db)):
    cur = db.execute("""
        SELECT 
            o.id, 
            o.first_name, 
            o.last_name, 
            o.badge_number,
            COUNT(DISTINCT a.id) as arrests,
            COUNT(DISTINCT c.id) as citations,
            COUNT(DISTINCT e.id) as videos
        FROM Officers o
        LEFT JOIN Mark43_Arrests a ON o.id = a.officer_id
        LEFT JOIN Crossroads_Citations c ON o.id = c.officer_id
        LEFT JOIN Evidence_Video_Metadata e ON o.id = e.officer_id
        GROUP BY o.id
        ORDER BY arrests DESC, citations DESC
    """)
    
    return {"officer_activity": [dict(row) for row in cur.fetchall()]}

@app.get("/api/graph/person/{person_id}")
def get_person_graph(person_id: int, db: sqlite3.Connection = Depends(get_db)):
    nodes = []
    edges = []
    
    # 1. Person Node
    cur = db.execute("SELECT id, first_name, last_name FROM Persons WHERE id = ?", (person_id,))
    person = cur.fetchone()
    if not person:
        return {"error": "Person not found"}
        
    person_node_id = f"person_{person['id']}"
    nodes.append({
        "id": person_node_id,
        "label": f"{person['first_name']} {person['last_name']}",
        "type": "Person"
    })
    
    # 2. Vehicles and Locations via Citations
    cur = db.execute("""
        SELECT DISTINCT c.vehicle_id, c.location, v.license_plate, v.make, v.model
        FROM Crossroads_Citations c
        JOIN Vehicles v ON c.vehicle_id = v.id
        WHERE c.person_id = ?
    """, (person_id,))
    
    seen_vehicles = set()
    seen_locations = set()
    
    for row in cur.fetchall():
        # Vehicle Nodes
        v_id = row["vehicle_id"]
        v_node_id = f"vehicle_{v_id}"
        if v_node_id not in seen_vehicles:
            nodes.append({
                "id": v_node_id,
                "label": f"Plate: {row['license_plate']} ({row['make']} {row['model']})",
                "type": "Vehicle"
            })
            edges.append({"source": person_node_id, "target": v_node_id, "label": "cited_in"})
            seen_vehicles.add(v_node_id)
            
        # Location Nodes
        loc = row["location"]
        if loc:
            # We use python's built-in hash but ensure it's positive and converted to string for ID
            # Better: just use a clean ID derived from the string
            import hashlib
            loc_hash = hashlib.md5(loc.encode()).hexdigest()[:8]
            loc_node_id = f"location_{loc_hash}"
            if loc_node_id not in seen_locations:
                nodes.append({
                    "id": loc_node_id,
                    "label": loc,
                    "type": "Location"
                })
                seen_locations.add(loc_node_id)
            # Edge between person and location
            edges.append({"source": person_node_id, "target": loc_node_id, "label": "cited_at"})

    # 3. Officers via Citations and Arrests
    cur = db.execute("""
        SELECT DISTINCT o.id, o.first_name, o.last_name, o.badge_number, 'arrested_by' as interaction_type
        FROM Mark43_Arrests a
        JOIN Officers o ON a.officer_id = o.id
        WHERE a.person_id = ?
        
        UNION
        
        SELECT DISTINCT o.id, o.first_name, o.last_name, o.badge_number, 'cited_by' as interaction_type
        FROM Crossroads_Citations c
        JOIN Officers o ON c.officer_id = o.id
        WHERE c.person_id = ?
    """, (person_id, person_id))
    
    seen_officers = set()
    
    for row in cur.fetchall():
        o_id = row["id"]
        o_node_id = f"officer_{o_id}"
        if o_node_id not in seen_officers:
            nodes.append({
                "id": o_node_id,
                "label": f"Ofc. {row['last_name']} ({row['badge_number']})",
                "type": "Officer"
            })
            seen_officers.add(o_node_id)
            
        # Edge from person to officer
        edges.append({"source": person_node_id, "target": o_node_id, "label": row["interaction_type"]})

    return {
        "nodes": nodes,
        "edges": edges
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
