"""CLI: python -m seed --reset

Drops + recreates the SQLite db, applies schema, inserts curated rows,
generates the Faker-driven scale-up, and seeds demo users.
"""
import argparse
import sqlite3

from app.config import get_settings
from app.db import DB_PATH
from app.seed.curated import insert_curated
from app.seed.scale import insert_scaled
from app.seed.schema import SCHEMA_SQL
from app.seed.users import seed_users


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed the Concord PD demo database.")
    parser.add_argument("--reset", action="store_true", help="Drop existing DB before seeding.")
    args = parser.parse_args()

    if args.reset and DB_PATH.exists():
        DB_PATH.unlink()

    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(SCHEMA_SQL)
    insert_curated(conn)
    insert_scaled(conn)
    settings = get_settings()
    seed_users(conn, settings.demo_officer_pw, settings.demo_analyst_pw, settings.demo_captain_pw)
    conn.commit()
    conn.close()
    print(f"Seeded {DB_PATH}")


if __name__ == "__main__":
    main()
