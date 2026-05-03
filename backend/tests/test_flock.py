def test_flock_scans_default(client):
    r = client.get("/api/flock/scans")
    assert r.status_code == 200
    body = r.json()
    assert "scans" in body
    assert isinstance(body["scans"], list)


def test_flock_scans_filter_hit_type(client):
    body = client.get("/api/flock/scans?hit_type=warrant&limit=200").json()
    for s in body["scans"]:
        assert s["hit_type"] == "warrant"


def test_flock_scans_limit_respected(client):
    body = client.get("/api/flock/scans?limit=5").json()
    assert len(body["scans"]) <= 5


def test_flock_scan_has_vehicle_embedded(client):
    body = client.get("/api/flock/scans?limit=10").json()
    if body["scans"]:
        assert body["scans"][0]["vehicle"] is not None
        assert "license_plate" in body["scans"][0]["vehicle"]
