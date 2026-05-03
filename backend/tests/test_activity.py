def test_activity_recent_default(client):
    r = client.get("/api/activity/recent")
    assert r.status_code == 200
    body = r.json()
    assert "items" in body


def test_activity_recent_limit(client):
    body = client.get("/api/activity/recent?limit=10").json()
    assert len(body["items"]) <= 10


def test_activity_recent_sorted_desc(client):
    body = client.get("/api/activity/recent?limit=30").json()
    timestamps = [it["timestamp"] for it in body["items"]]
    assert timestamps == sorted(timestamps, reverse=True)


def test_activity_recent_has_kind_and_source(client):
    body = client.get("/api/activity/recent?limit=20").json()
    for it in body["items"]:
        assert it["kind"] in ("arrest", "citation", "flock_scan")
        assert it["source"] in ("mark43", "crossroads", "flock")
        assert it["detail"]  # short label
