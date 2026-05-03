import os, sqlite3
from pathlib import Path

DB_PATH = Path(os.getenv("CPD_DB_PATH", Path(__file__).parent.parent / "data" / "concord_pd_dummy_data.db"))

def get_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
    finally:
        conn.close()
