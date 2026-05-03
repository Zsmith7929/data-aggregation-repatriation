"""Faker-driven scale-up. Adds rows on top of the curated subset.

NEVER touches curated IDs (officers 1-12, persons 101-108, vehicles 201-207,
arrests 5001-5008, citations 6001-6012, flock 7001-7011, evidence 8001-8006).
Frequent-flyer logic preserved from design/uploads/seed_data.py:122-123 —
~15% of persons receive ~70% of incidents.
"""
import json
import random
import sqlite3
from datetime import datetime, timedelta

from faker import Faker

from .curated import BASELINE, ago

fake = Faker()
Faker.seed(42)
random.seed(42)

# Match design/shared/mock-data.js camera/intersection vocabulary
MAKES = ["Honda", "Toyota", "Ford", "Chevrolet", "Nissan", "Subaru", "Dodge", "Hyundai", "Kia", "Jeep", "Tesla", "Mazda"]
MODELS_BY_MAKE = {
    "Honda": ["Civic", "Accord", "CR-V", "Pilot"],
    "Toyota": ["Camry", "Corolla", "RAV4", "Tacoma"],
    "Ford": ["F-150", "Explorer", "Escape", "Focus"],
    "Chevrolet": ["Silverado", "Tahoe", "Equinox", "Malibu"],
    "Nissan": ["Altima", "Sentra", "Rogue", "Frontier"],
    "Subaru": ["Outback", "Forester", "Impreza", "Crosstrek"],
    "Dodge": ["Charger", "Challenger", "Durango", "Ram 1500"],
    "Hyundai": ["Elantra", "Sonata", "Tucson", "Santa Fe"],
    "Kia": ["Soul", "Forte", "Sorento", "Sportage"],
    "Jeep": ["Wrangler", "Cherokee", "Grand Cherokee", "Compass"],
    "Tesla": ["Model 3", "Model Y", "Model S", "Model X"],
    "Mazda": ["CX-5", "Mazda3", "Mazda6", "CX-30"],
}
COLORS = ["Black", "White", "Silver", "Gray", "Red", "Blue", "Green", "Brown", "Beige"]

PENAL_CODES = ["10-43", "10-50", "245 PC", "459 PC", "11350 HS", "23152 VC", "273.5 PC"]
VIOLATION_TYPES = ["Speeding", "Running Red Light", "Expired Registration", "No Insurance", "Reckless Driving", "DUI"]
HIT_TYPES = ["none", "none", "none", "none", "stolen", "warrant", "suspended_license"]

WARRANT_POOL = [
    "Failure to Appear",
    "Outstanding — Petty Theft",
    "Domestic Violence — 273.5 PC",
    "Outstanding — Burglary",
    "Probation Violation",
]

# Real Concord intersections (port from mock-data.js + extend)
CONCORD_INTERSECTIONS = [
    "Concord Ave & Galindo St", "Treat Blvd & Oak Grove Rd", "Clayton Rd & Ygnacio Valley Rd",
    "Monument Blvd & Detroit Ave", "Willow Pass Rd & Port Chicago Hwy", "Salvio St & Mt Diablo St",
    "Concord Blvd & Bailey Rd", "Galindo St & Clayton Rd", "Bailey Rd & West St",
    "Detroit Ave & Concord Ave", "Ygnacio Valley Rd & Cowell Rd", "Willow Pass & Sun Valley",
    "Concord Ave & Market St", "Monument Blvd & Mohr Ln", "Clayton Rd & Treat Blvd",
    "Bailey Rd & Port Chicago Hwy", "Salvio St & Galindo St", "Galindo St & Concord Ave",
    "Treat Blvd & Bancroft Rd", "Oak Grove Rd & Treat Blvd", "Willow Pass Rd & Bailey Rd",
    "Mt Diablo St & Salvio St", "Concord Blvd & Detroit Ave", "Clayton Rd & Bailey Rd",
    "Ygnacio Valley Rd & Clayton Rd", "Monument Blvd & Bailey Rd", "Detroit Ave & Salvio St",
    "Concord Ave & Bailey Rd", "Willow Pass Rd & Concord Ave", "Mt Diablo St & Galindo St",
]

# FLOCK camera pool — extends mock-data.js naming convention
FLOCK_CAMERAS = []
for _i in range(1, 25):
    _street, _dir = random.choice([
        ("Galindo", "S/B"), ("Galindo", "N/B"), ("Monument", "E/B"), ("Monument", "W/B"),
        ("Treat", "E/B"), ("Treat", "W/B"), ("Willow Pass", "E/B"), ("Willow Pass", "W/B"),
        ("Bailey", "N/B"), ("Bailey", "S/B"), ("Salvio", "E/B"), ("Concord", "N/B"),
        ("Clayton", "E/B"), ("Clayton", "W/B"), ("Oak Grove", "N/B"), ("Detroit", "S/B"),
    ])
    FLOCK_CAMERAS.append(f"FLOCK-CON-{_i:02d} {_street} {_dir}")

CONCORD_CENTER = (37.9779, -122.0311)


def insert_scaled(conn: sqlite3.Connection) -> None:
    # 1) Officers: add IDs 13..50
    for new_id in range(13, 51):
        conn.execute(
            "INSERT OR REPLACE INTO Officers (id, first_name, last_name, badge_number) VALUES (?, ?, ?, ?)",
            (new_id, fake.first_name(), fake.last_name(), fake.unique.bothify(text="###-###")),
        )

    # 2) Persons: add IDs 109..250 (142 new)
    for new_id in range(109, 251):
        warrants = []
        if random.random() < 0.20:
            warrants = [random.choice(WARRANT_POOL)]
        threat_level = random.choices([1, 2, 3], weights=[0.70, 0.25, 0.05])[0]
        conn.execute(
            "INSERT OR REPLACE INTO Persons (id, first_name, last_name, dob, address, warrants, aliases, threat_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (
                new_id, fake.first_name(), fake.last_name(),
                fake.date_of_birth(minimum_age=18, maximum_age=80).isoformat(),
                f"{fake.building_number()} {random.choice(['Galindo','Treat','Monument','Concord','Willow Pass','Bailey','Salvio','Clayton'])} {random.choice(['St','Ave','Rd','Blvd'])}, Concord, CA 94520",
                json.dumps(warrants),
                json.dumps([]),
                threat_level,
            ),
        )

    # 3) Vehicles: add IDs 208..400 (193 new)
    for new_id in range(208, 401):
        make = random.choice(MAKES)
        model = random.choice(MODELS_BY_MAKE[make])
        conn.execute(
            "INSERT OR REPLACE INTO Vehicles (id, license_plate, make, model, year, color) VALUES (?, ?, ?, ?, ?, ?)",
            (
                new_id, fake.unique.bothify(text="#???###").upper(),
                make, model,
                random.randint(2008, 2024),
                random.choice(COLORS),
            ),
        )

    # IDs available for incidents
    all_officer_ids = list(range(1, 51))
    all_person_ids = list(range(101, 251))
    all_vehicle_ids = list(range(201, 401))
    frequent_persons = random.sample(all_person_ids, max(1, int(len(all_person_ids) * 0.15)))
    frequent_vehicles = random.sample(all_vehicle_ids, max(1, int(len(all_vehicle_ids) * 0.15)))

    # 4) Incidents: 580 triples (arrest+citation+flock+evidence)
    next_arrest_id = 5009     # curated reserved 5001-5008
    next_citation_id = 6013   # curated reserved 6001-6012
    next_flock_id = 7012      # curated reserved 7001-7011
    next_evidence_id = 8007   # curated reserved 8001-8006

    for _ in range(580):
        p_id = random.choice(frequent_persons) if random.random() < 0.7 else random.choice(all_person_ids)
        v_id = random.choice(frequent_vehicles) if random.random() < 0.7 else random.choice(all_vehicle_ids)
        o_id = random.choice(all_officer_ids)

        days_back = random.randint(0, 365)
        hours_back = random.randint(0, 23)
        incident_dt = BASELINE - timedelta(days=days_back, hours=hours_back)
        incident_iso = incident_dt.isoformat()

        # FLOCK scan ~1-30 minutes prior to incident (80% chance)
        if random.random() < 0.8:
            scan_dt = incident_dt - timedelta(minutes=random.randint(1, 30))
            lat = CONCORD_CENTER[0] + random.uniform(-0.04, 0.04)
            lng = CONCORD_CENTER[1] + random.uniform(-0.04, 0.04)
            conn.execute(
                "INSERT OR REPLACE INTO FLOCK_Scans (id, vehicle_id, scan_timestamp, lat, lng, hit_type, camera) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (next_flock_id, v_id, scan_dt.isoformat(), lat, lng, random.choice(HIT_TYPES), random.choice(FLOCK_CAMERAS)),
            )
            next_flock_id += 1

        # Citation (60% chance)
        if random.random() < 0.6:
            conn.execute(
                "INSERT OR REPLACE INTO Crossroads_Citations (id, person_id, vehicle_id, officer_id, citation_date, violation_type, location) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (next_citation_id, p_id, v_id, o_id, incident_iso,
                 random.choice(VIOLATION_TYPES), random.choice(CONCORD_INTERSECTIONS)),
            )
            next_citation_id += 1

        # Arrest (40% chance)
        if random.random() < 0.4:
            conn.execute(
                "INSERT OR REPLACE INTO Mark43_Arrests (id, person_id, officer_id, arrest_date, narrative, offense_code) VALUES (?, ?, ?, ?, ?, ?)",
                (next_arrest_id, p_id, o_id, incident_iso, fake.text(max_nb_chars=180), random.choice(PENAL_CODES)),
            )

            # Evidence video (90% of arrests)
            if random.random() < 0.9:
                upload_dt = incident_dt + timedelta(hours=random.randint(1, 24))
                conn.execute(
                    "INSERT OR REPLACE INTO Evidence_Video_Metadata (id, arrest_id, officer_id, duration_seconds, upload_date, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?)",
                    (next_evidence_id, next_arrest_id, o_id, random.randint(120, 3600), upload_dt.isoformat(), f"bodycam_{next_evidence_id:04d}"),
                )
                next_evidence_id += 1
            next_arrest_id += 1
