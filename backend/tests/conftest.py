import sqlite3
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.db import get_db
from backend.app.seed.schema import SCHEMA_SQL
from backend.app.seed.curated import insert_curated
from backend.app.seed.users import seed_users


@pytest.fixture
def db():
    conn = sqlite3.connect(":memory:", check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA_SQL)
    insert_curated(conn)
    seed_users(conn, "demo", "demo", "demo")
    conn.commit()
    yield conn
    conn.close()


@pytest.fixture
def client(db):
    def _get_db():
        yield db
    app.dependency_overrides[get_db] = _get_db
    yield TestClient(app)
    app.dependency_overrides.clear()
