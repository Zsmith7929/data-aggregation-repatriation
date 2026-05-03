"""Demo user accounts for the three personas (officer / analyst / command).

Passwords are passed in at seed time from `app.config.Settings`
(env vars CPD_DEMO_OFFICER_PW, etc., default "demo").
"""
import sqlite3

from passlib.hash import bcrypt


def seed_users(conn: sqlite3.Connection, officer_pw: str, analyst_pw: str, captain_pw: str) -> None:
    rows = [
        ("ofc.okafor", bcrypt.hash(officer_pw), "Dana Okafor",  "officer", "318-221"),
        ("a.chu",      bcrypt.hash(analyst_pw), "Allison Chu",  "analyst", None),
        ("capt.diaz",  bcrypt.hash(captain_pw), "Maria Diaz",   "command", "012-001"),
    ]
    conn.executemany(
        "INSERT OR REPLACE INTO Users (username, password_hash, full_name, persona, badge_number) VALUES (?, ?, ?, ?, ?)",
        rows,
    )
