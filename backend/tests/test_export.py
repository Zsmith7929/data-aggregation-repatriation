def test_export_search_csv(client):
    r = client.post("/api/export/csv", json={"kind": "search", "payload": {"q": "Hollander"}})
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("text/csv")
    text = r.text
    # Header + at least one data row
    lines = [l for l in text.splitlines() if l.strip()]
    assert len(lines) >= 2
    assert lines[0]  # header line
    assert "Hollander" in text


def test_export_person_timeline_csv(client):
    r = client.post("/api/export/csv", json={"kind": "person_timeline", "payload": {"person_id": 101}})
    assert r.status_code == 200
    assert r.headers["content-type"].startswith("text/csv")
    text = r.text
    lines = [l for l in text.splitlines() if l.strip()]
    # Header + at least one event for person 101 (curated has multiple)
    assert len(lines) >= 2
    # Header should contain expected columns
    header = lines[0].lower()
    for col in ("date", "type", "source"):
        assert col in header


def test_export_unknown_kind_400(client):
    r = client.post("/api/export/csv", json={"kind": "bogus", "payload": {}})
    assert r.status_code == 400


def test_export_person_timeline_unknown_id(client):
    r = client.post("/api/export/csv", json={"kind": "person_timeline", "payload": {"person_id": 99999}})
    assert r.status_code == 404
