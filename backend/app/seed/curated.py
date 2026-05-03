"""Verbatim port of design/shared/mock-data.js — curated demo data.

These records (12 officers, 8 persons, 7 vehicles, 8 arrests, 12 citations,
11 FLOCK scans, 6 evidence videos) are the source of truth for demo
screenshots and the in-browser mock that drove design review. Their IDs
are reserved (officers 1-12, persons 101-108, vehicles 201-207, arrests
5001-5008, citations 6001-6012, flock 7001-7011, evidence 8001-8006).

The Phase C scale-up generator (scale.py) only adds IDs above these.
"""
import json
import sqlite3
from datetime import datetime, timedelta

# Baseline timestamp matches design/shared/mock-data.js line 46.
# All `ago(d, h, m)` results are computed relative to this anchor.
BASELINE = datetime.fromisoformat("2026-04-30T18:00:00-07:00")


def ago(d: int = 0, h: int = 0, m: int = 0) -> str:
    """Mirror of mock-data.js `ago(d, h, m)` — returns ISO string."""
    return (BASELINE - timedelta(days=d, hours=h, minutes=m)).isoformat()


# ----- 12 OFFICERS (mock-data.js:7-20) -----
OFFICERS = [
    {"id": 1, "first_name": "Marcus", "last_name": "Reyes", "badge_number": "412-088"},
    {"id": 2, "first_name": "Dana", "last_name": "Okafor", "badge_number": "318-221"},
    {"id": 3, "first_name": "Tomás", "last_name": "Iverson", "badge_number": "509-104"},
    {"id": 4, "first_name": "Priya", "last_name": "Shah", "badge_number": "287-365"},
    {"id": 5, "first_name": "Connor", "last_name": "Whitfield", "badge_number": "611-290"},
    {"id": 6, "first_name": "Aisha", "last_name": "Tran", "badge_number": "402-118"},
    {"id": 7, "first_name": "Jermaine", "last_name": "Lopes", "badge_number": "555-902"},
    {"id": 8, "first_name": "Hannah", "last_name": "Boudreau", "badge_number": "208-447"},
    {"id": 9, "first_name": "Rafael", "last_name": "Kovac", "badge_number": "739-051"},
    {"id": 10, "first_name": "Naomi", "last_name": "Pell", "badge_number": "163-820"},
    {"id": 11, "first_name": "Wyatt", "last_name": "Cho", "badge_number": "877-313"},
    {"id": 12, "first_name": "Imani", "last_name": "Burke", "badge_number": "344-661"},
]

# ----- 8 PERSONS with warrants/aliases/threat_level (mock-data.js:22-31) -----
PERSONS = [
    {
        "id": 101, "first_name": "Damian", "last_name": "Hollander",
        "dob": "1986-04-19",
        "address": "1471 Galindo St, Concord, CA 94520",
        "warrants": ["Failure to Appear — DUI", "Felony Petty Theft"],
        "aliases": ["D. Hollins"],
        "threat_level": 3,
    },
    {
        "id": 102, "first_name": "Roselyn", "last_name": "Marquez",
        "dob": "1992-11-02",
        "address": "2210 Monument Blvd #14, Concord, CA 94520",
        "warrants": [],
        "aliases": ["Rose M."],
        "threat_level": 1,
    },
    {
        "id": 103, "first_name": "Theo", "last_name": "Bingham",
        "dob": "1979-07-30",
        "address": "987 Clayton Rd, Concord, CA 94521",
        "warrants": ["Domestic Violence — 273.5 PC"],
        "aliases": [],
        "threat_level": 2,
    },
    {
        "id": 104, "first_name": "Marisol", "last_name": "Vega",
        "dob": "1995-02-14",
        "address": "44 Salvio St, Concord, CA 94520",
        "warrants": [],
        "aliases": [],
        "threat_level": 1,
    },
    {
        "id": 105, "first_name": "Aldo", "last_name": "Petrov",
        "dob": "1971-09-08",
        "address": "718 Treat Blvd, Concord, CA 94518",
        "warrants": [],
        "aliases": [],
        "threat_level": 1,
    },
    {
        "id": 106, "first_name": "Justine", "last_name": "Park",
        "dob": "1988-12-21",
        "address": "330 Willow Pass Rd, Concord, CA 94520",
        "warrants": [],
        "aliases": [],
        "threat_level": 1,
    },
    {
        "id": 107, "first_name": "Kenji", "last_name": "Aldana",
        "dob": "1990-06-04",
        "address": "1290 Detroit Ave, Concord, CA 94518",
        "warrants": [],
        "aliases": [],
        "threat_level": 1,
    },
    {
        "id": 108, "first_name": "Sergei", "last_name": "Holm",
        "dob": "1984-01-17",
        "address": "55 Bailey Rd, Concord, CA 94521",
        "warrants": ["Outstanding — Burglary"],
        "aliases": [],
        "threat_level": 2,
    },
]

# ----- 7 VEHICLES (mock-data.js:33-41) -----
VEHICLES = [
    {"id": 201, "license_plate": "8KZX449", "make": "Chevrolet", "model": "Tahoe", "year": 2014, "color": "Black"},
    {"id": 202, "license_plate": "6MRA017", "make": "Toyota", "model": "Camry", "year": 2019, "color": "Silver"},
    {"id": 203, "license_plate": "9JLE221", "make": "Honda", "model": "Civic", "year": 2008, "color": "White"},
    {"id": 204, "license_plate": "4BNW338", "make": "Ford", "model": "F-150", "year": 2021, "color": "Red"},
    {"id": 205, "license_plate": "7CTR902", "make": "Nissan", "model": "Altima", "year": 2016, "color": "Gray"},
    {"id": 206, "license_plate": "5PQK148", "make": "Dodge", "model": "Charger", "year": 2020, "color": "Blue"},
    {"id": 207, "license_plate": "3VMD710", "make": "Subaru", "model": "Outback", "year": 2017, "color": "Green"},
]

# ----- 8 ARRESTS with real penal codes + procedural narratives (mock-data.js:53-62) -----
ARRESTS = [
    {
        "id": 5001, "person_id": 101, "officer_id": 1,
        "arrest_date": ago(2, 4),
        "narrative": "Subject observed driving westbound on Concord Ave at high rate of speed. Vehicle stop conducted. Strong odor of alcoholic beverage. FSTs administered. Subject arrested without incident.",
        "offense_code": "23152 VC",
    },
    {
        "id": 5002, "person_id": 101, "officer_id": 3,
        "arrest_date": ago(48, 0),
        "narrative": "Per BOLO, subject located at 7-Eleven, Monument Blvd. Subject confirmed via warrant check. Taken into custody.",
        "offense_code": "10-50",
    },
    {
        "id": 5003, "person_id": 103, "officer_id": 2,
        "arrest_date": ago(11, 6),
        "narrative": "Domestic disturbance call. Subject contacted at residence. Visible injuries to RP. Subject placed under arrest.",
        "offense_code": "245 PC",
    },
    {
        "id": 5004, "person_id": 108, "officer_id": 5,
        "arrest_date": ago(18, 9),
        "narrative": "Subject located inside a vehicle parked behind a closed business. Tools consistent with auto burglary present. Arrested.",
        "offense_code": "459 PC",
    },
    {
        "id": 5005, "person_id": 105, "officer_id": 7,
        "arrest_date": ago(63, 0),
        "narrative": "Subject involved in shoplifting at Sunvalley Mall. Loss prevention contacted PD. Subject cooperative.",
        "offense_code": "10-50",
    },
    {
        "id": 5006, "person_id": 101, "officer_id": 1,
        "arrest_date": ago(95, 0),
        "narrative": "Subject observed loitering near closed business. Stop conducted. Methamphetamine recovered.",
        "offense_code": "11350 HS",
    },
    {
        "id": 5007, "person_id": 107, "officer_id": 4,
        "arrest_date": ago(5, 11),
        "narrative": "Outstanding warrant served at residence. Subject compliant.",
        "offense_code": "10-43",
    },
    {
        "id": 5008, "person_id": 102, "officer_id": 6,
        "arrest_date": ago(140, 0),
        "narrative": "Subject located driving stolen vehicle on Clayton Rd.",
        "offense_code": "10-50",
    },
]

# ----- 12 CITATIONS with real Concord intersections (mock-data.js:64-77) -----
CITATIONS = [
    {"id": 6001, "person_id": 101, "vehicle_id": 201, "officer_id": 1, "citation_date": ago(2, 4, 18), "violation_type": "DUI", "location": "Concord Ave & Galindo St"},
    {"id": 6002, "person_id": 102, "vehicle_id": 202, "officer_id": 2, "citation_date": ago(0, 9), "violation_type": "Speeding", "location": "Treat Blvd & Oak Grove Rd"},
    {"id": 6003, "person_id": 104, "vehicle_id": 203, "officer_id": 3, "citation_date": ago(1, 16), "violation_type": "Running Red Light", "location": "Clayton Rd & Ygnacio Valley Rd"},
    {"id": 6004, "person_id": 101, "vehicle_id": 201, "officer_id": 4, "citation_date": ago(20, 0), "violation_type": "Expired Registration", "location": "Monument Blvd & Detroit Ave"},
    {"id": 6005, "person_id": 103, "vehicle_id": 204, "officer_id": 5, "citation_date": ago(31, 0), "violation_type": "Reckless Driving", "location": "Willow Pass Rd & Port Chicago Hwy"},
    {"id": 6006, "person_id": 105, "vehicle_id": 205, "officer_id": 1, "citation_date": ago(58, 0), "violation_type": "No Insurance", "location": "Salvio St & Mt Diablo St"},
    {"id": 6007, "person_id": 106, "vehicle_id": 206, "officer_id": 7, "citation_date": ago(0, 2), "violation_type": "Speeding", "location": "Concord Blvd & Bailey Rd"},
    {"id": 6008, "person_id": 101, "vehicle_id": 207, "officer_id": 6, "citation_date": ago(72, 0), "violation_type": "DUI", "location": "Galindo St & Clayton Rd"},
    {"id": 6009, "person_id": 108, "vehicle_id": 201, "officer_id": 2, "citation_date": ago(40, 0), "violation_type": "Expired Registration", "location": "Bailey Rd & West St"},
    {"id": 6010, "person_id": 107, "vehicle_id": 203, "officer_id": 8, "citation_date": ago(0, 5), "violation_type": "Running Red Light", "location": "Detroit Ave & Concord Ave"},
    {"id": 6011, "person_id": 102, "vehicle_id": 202, "officer_id": 9, "citation_date": ago(4, 0), "violation_type": "Speeding", "location": "Ygnacio Valley Rd & Cowell Rd"},
    {"id": 6012, "person_id": 104, "vehicle_id": 205, "officer_id": 11, "citation_date": ago(13, 7), "violation_type": "Reckless Driving", "location": "Willow Pass & Sun Valley"},
]

# ----- 11 FLOCK SCANS with camera + lat/lng (mock-data.js:79-91) -----
FLOCK_SCANS = [
    {"id": 7001, "vehicle_id": 201, "scan_timestamp": ago(2, 4, 22), "lat": 37.9755, "lng": -122.0322, "hit_type": "warrant", "camera": "FLOCK-CON-04 Galindo S/B"},
    {"id": 7002, "vehicle_id": 201, "scan_timestamp": ago(20, 0, 15), "lat": 37.9684, "lng": -121.9999, "hit_type": "none", "camera": "FLOCK-CON-12 Monument E/B"},
    {"id": 7003, "vehicle_id": 204, "scan_timestamp": ago(0, 1), "lat": 37.9899, "lng": -122.0211, "hit_type": "stolen", "camera": "FLOCK-CON-07 Willow Pass W/B"},
    {"id": 7004, "vehicle_id": 207, "scan_timestamp": ago(0, 0, 38), "lat": 37.9620, "lng": -122.0489, "hit_type": "suspended_license", "camera": "FLOCK-CON-19 Treat W/B"},
    {"id": 7005, "vehicle_id": 202, "scan_timestamp": ago(0, 0, 12), "lat": 37.9501, "lng": -122.0560, "hit_type": "none", "camera": "FLOCK-CON-21 Oak Grove"},
    {"id": 7006, "vehicle_id": 206, "scan_timestamp": ago(0, 0, 4), "lat": 38.0050, "lng": -122.0103, "hit_type": "warrant", "camera": "FLOCK-CON-02 Bailey N/B"},
    {"id": 7007, "vehicle_id": 205, "scan_timestamp": ago(0, 3), "lat": 37.9712, "lng": -122.0410, "hit_type": "none", "camera": "FLOCK-CON-15 Salvio E/B"},
    {"id": 7008, "vehicle_id": 203, "scan_timestamp": ago(0, 5, 30), "lat": 37.9821, "lng": -121.9888, "hit_type": "none", "camera": "FLOCK-CON-08 Clayton E/B"},
    {"id": 7009, "vehicle_id": 201, "scan_timestamp": ago(72, 0, 9), "lat": 37.9755, "lng": -122.0322, "hit_type": "warrant", "camera": "FLOCK-CON-04 Galindo S/B"},
    {"id": 7010, "vehicle_id": 204, "scan_timestamp": ago(0, 0, 28), "lat": 37.9978, "lng": -122.0388, "hit_type": "stolen", "camera": "FLOCK-CON-11 Concord N/B"},
    {"id": 7011, "vehicle_id": 206, "scan_timestamp": ago(0, 0, 2), "lat": 37.9788, "lng": -122.0299, "hit_type": "warrant", "camera": "FLOCK-CON-01 Galindo N/B"},
]

# ----- 6 EVIDENCE VIDEOS (mock-data.js:93-100) -----
EVIDENCE = [
    {"id": 8001, "arrest_id": 5001, "officer_id": 1, "duration_seconds": 1844, "upload_date": ago(2, 0), "thumbnail_url": "bodycam_01"},
    {"id": 8002, "arrest_id": 5002, "officer_id": 3, "duration_seconds": 612,  "upload_date": ago(48, 0), "thumbnail_url": "bodycam_02"},
    {"id": 8003, "arrest_id": 5003, "officer_id": 2, "duration_seconds": 2188, "upload_date": ago(11, 4), "thumbnail_url": "bodycam_03"},
    {"id": 8004, "arrest_id": 5004, "officer_id": 5, "duration_seconds": 901,  "upload_date": ago(18, 7), "thumbnail_url": "bodycam_04"},
    {"id": 8005, "arrest_id": 5006, "officer_id": 1, "duration_seconds": 478,  "upload_date": ago(95, 0), "thumbnail_url": "bodycam_05"},
    {"id": 8006, "arrest_id": 5007, "officer_id": 4, "duration_seconds": 1320, "upload_date": ago(5, 9),  "thumbnail_url": "bodycam_06"},
]


def insert_curated(conn: sqlite3.Connection) -> None:
    """Insert all curated rows. Idempotent via INSERT OR REPLACE."""
    for o in OFFICERS:
        conn.execute(
            "INSERT OR REPLACE INTO Officers (id, first_name, last_name, badge_number) VALUES (?, ?, ?, ?)",
            (o["id"], o["first_name"], o["last_name"], o["badge_number"]),
        )
    for p in PERSONS:
        conn.execute(
            "INSERT OR REPLACE INTO Persons (id, first_name, last_name, dob, address, warrants, aliases, threat_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (
                p["id"], p["first_name"], p["last_name"], p["dob"], p["address"],
                json.dumps(p.get("warrants", [])),
                json.dumps(p.get("aliases", [])),
                p.get("threat_level", 1),
            ),
        )
    for v in VEHICLES:
        conn.execute(
            "INSERT OR REPLACE INTO Vehicles (id, license_plate, make, model, year, color) VALUES (?, ?, ?, ?, ?, ?)",
            (v["id"], v["license_plate"], v["make"], v["model"], v["year"], v["color"]),
        )
    for a in ARRESTS:
        conn.execute(
            "INSERT OR REPLACE INTO Mark43_Arrests (id, person_id, officer_id, arrest_date, narrative, offense_code) VALUES (?, ?, ?, ?, ?, ?)",
            (a["id"], a["person_id"], a["officer_id"], a["arrest_date"], a["narrative"], a["offense_code"]),
        )
    for c in CITATIONS:
        conn.execute(
            "INSERT OR REPLACE INTO Crossroads_Citations (id, person_id, vehicle_id, officer_id, citation_date, violation_type, location) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (c["id"], c["person_id"], c["vehicle_id"], c["officer_id"], c["citation_date"], c["violation_type"], c["location"]),
        )
    for s in FLOCK_SCANS:
        conn.execute(
            "INSERT OR REPLACE INTO FLOCK_Scans (id, vehicle_id, scan_timestamp, lat, lng, hit_type, camera) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (s["id"], s["vehicle_id"], s["scan_timestamp"], s["lat"], s["lng"], s["hit_type"], s["camera"]),
        )
    for e in EVIDENCE:
        conn.execute(
            "INSERT OR REPLACE INTO Evidence_Video_Metadata (id, arrest_id, officer_id, duration_seconds, upload_date, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?)",
            (e["id"], e["arrest_id"], e["officer_id"], e["duration_seconds"], e["upload_date"], e["thumbnail_url"]),
        )
