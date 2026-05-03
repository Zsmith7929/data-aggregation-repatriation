"""SQLite schema for the Concord PD Single Pane POC.

Mirrors design/uploads/seed_data.py with the following Phase C additions:
- Persons gains warrants (JSON), aliases (JSON), threat_level (1-3).
- FLOCK_Scans renames latitude/longitude -> lat/lng and adds camera.
- New Users table for demo authentication (officer/analyst/command).
"""

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS Officers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    badge_number TEXT UNIQUE
);

CREATE TABLE IF NOT EXISTS Persons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    dob DATE,
    address TEXT,
    warrants TEXT DEFAULT '[]',
    aliases TEXT DEFAULT '[]',
    threat_level INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS Vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_plate TEXT UNIQUE,
    make TEXT,
    model TEXT,
    year INTEGER,
    color TEXT
);

CREATE TABLE IF NOT EXISTS Mark43_Arrests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    person_id INTEGER,
    officer_id INTEGER,
    arrest_date DATETIME,
    narrative TEXT,
    offense_code TEXT,
    FOREIGN KEY (person_id) REFERENCES Persons(id),
    FOREIGN KEY (officer_id) REFERENCES Officers(id)
);

CREATE TABLE IF NOT EXISTS Crossroads_Citations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    person_id INTEGER,
    vehicle_id INTEGER,
    officer_id INTEGER,
    citation_date DATETIME,
    violation_type TEXT,
    location TEXT,
    FOREIGN KEY (person_id) REFERENCES Persons(id),
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id),
    FOREIGN KEY (officer_id) REFERENCES Officers(id)
);

CREATE TABLE IF NOT EXISTS FLOCK_Scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_id INTEGER,
    scan_timestamp DATETIME,
    lat REAL,
    lng REAL,
    hit_type TEXT,
    camera TEXT,
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id)
);

CREATE TABLE IF NOT EXISTS Evidence_Video_Metadata (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    arrest_id INTEGER,
    officer_id INTEGER,
    duration_seconds INTEGER,
    upload_date DATETIME,
    thumbnail_url TEXT,
    FOREIGN KEY (arrest_id) REFERENCES Mark43_Arrests(id),
    FOREIGN KEY (officer_id) REFERENCES Officers(id)
);

CREATE TABLE IF NOT EXISTS Users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    persona TEXT NOT NULL CHECK(persona IN ('officer','analyst','command')),
    badge_number TEXT
);
"""
