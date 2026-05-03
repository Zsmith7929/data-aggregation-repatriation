import sqlite3
import random
import os
from faker import Faker
from datetime import datetime, timedelta

# Initialize Faker and seed for reproducibility
fake = Faker()
Faker.seed(42)
random.seed(42)

DB_NAME = 'concord_pd_dummy_data.db'

def create_schema(conn):
    cursor = conn.cursor()
    cursor.executescript("""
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
            address TEXT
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
            latitude REAL,
            longitude REAL,
            hit_type TEXT,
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
    """)
    conn.commit()

def generate_data(conn):
    cursor = conn.cursor()

    print("Generating core entities...")
    num_officers = 50
    num_persons = 1000
    num_vehicles = 500

    for _ in range(num_officers):
        cursor.execute("INSERT INTO Officers (first_name, last_name, badge_number) VALUES (?, ?, ?)",
                       (fake.first_name(), fake.last_name(), fake.unique.bothify(text='###-###')))

    for _ in range(num_persons):
        cursor.execute("INSERT INTO Persons (first_name, last_name, dob, address) VALUES (?, ?, ?, ?)",
                       (fake.first_name(), fake.last_name(), fake.date_of_birth(minimum_age=18, maximum_age=90).isoformat(), fake.address().replace('\n', ', ')))

    for _ in range(num_vehicles):
        cursor.execute("INSERT INTO Vehicles (license_plate, make, model, year, color) VALUES (?, ?, ?, ?, ?)",
                       (fake.unique.license_plate(), fake.word().capitalize(), fake.word().capitalize(), fake.year(), fake.color_name()))

    conn.commit()

    officer_ids = [row[0] for row in cursor.execute("SELECT id FROM Officers").fetchall()]
    person_ids = [row[0] for row in cursor.execute("SELECT id FROM Persons").fetchall()]
    vehicle_ids = [row[0] for row in cursor.execute("SELECT id FROM Vehicles").fetchall()]

    end_date = datetime.now()
    start_date = end_date - timedelta(days=365)

    offense_codes = ['10-43', '10-50', '245 PC', '459 PC', '11350 HS', '23152 VC']
    violation_types = ['Speeding', 'Running Red Light', 'Expired Registration', 'No Insurance', 'Reckless Driving', 'DUI']
    hit_types = ['none', 'none', 'none', 'none', 'stolen', 'warrant', 'suspended_license']

    # To ensure high cross-pollination, we create a subset of "frequent flyers"
    frequent_persons = random.sample(person_ids, int(num_persons * 0.15))
    frequent_vehicles = random.sample(vehicle_ids, int(num_vehicles * 0.15))
    
    num_incidents = 3000
    print(f"Generating {num_incidents} interconnected incidents over the last 12 months...")

    for _ in range(num_incidents):
        # 70% chance to pick a frequent flyer to ensure heavy cross-pollination
        p_id = random.choice(frequent_persons) if random.random() < 0.7 else random.choice(person_ids)
        v_id = random.choice(frequent_vehicles) if random.random() < 0.7 else random.choice(vehicle_ids)
        o_id = random.choice(officer_ids)

        incident_time = fake.date_time_between(start_date=start_date, end_date=end_date)
        
        # Create an interconnected incident
        # 80% chance a FLOCK scan happened right before
        if random.random() < 0.8:
            scan_time = incident_time - timedelta(minutes=random.randint(1, 30))
            cursor.execute("INSERT INTO FLOCK_Scans (vehicle_id, scan_timestamp, latitude, longitude, hit_type) VALUES (?, ?, ?, ?, ?)",
                           (v_id, scan_time.isoformat(), float(fake.latitude()), float(fake.longitude()), random.choice(hit_types)))

        # 60% chance of a citation
        if random.random() < 0.6:
            cursor.execute("INSERT INTO Crossroads_Citations (person_id, vehicle_id, officer_id, citation_date, violation_type, location) VALUES (?, ?, ?, ?, ?, ?)",
                           (p_id, v_id, o_id, incident_time.isoformat(), random.choice(violation_types), fake.street_address().replace('\n', ', ')))

        # 40% chance of an arrest
        if random.random() < 0.4:
            cursor.execute("INSERT INTO Mark43_Arrests (person_id, officer_id, arrest_date, narrative, offense_code) VALUES (?, ?, ?, ?, ?)",
                           (p_id, o_id, incident_time.isoformat(), fake.text(max_nb_chars=200), random.choice(offense_codes)))
            
            arrest_id = cursor.lastrowid
            
            # If there's an arrest, 90% chance there's bodycam footage linked to it
            if random.random() < 0.9:
                upload_time = incident_time + timedelta(hours=random.randint(1, 24))
                cursor.execute("INSERT INTO Evidence_Video_Metadata (arrest_id, officer_id, duration_seconds, upload_date, thumbnail_url) VALUES (?, ?, ?, ?, ?)",
                               (arrest_id, o_id, random.randint(120, 3600), upload_time.isoformat(), fake.image_url()))

    conn.commit()

if __name__ == '__main__':
    if os.path.exists(DB_NAME):
        os.remove(DB_NAME)
        
    print(f"Connecting to database {DB_NAME}...")
    conn = sqlite3.connect(DB_NAME)
    create_schema(conn)
    generate_data(conn)
    conn.close()
    print("Database generation complete.")
