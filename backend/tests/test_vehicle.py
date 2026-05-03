def test_vehicle_360_basic(client):
    r = client.get("/api/vehicle/201/360")
    assert r.status_code == 200
    body = r.json()
    v = body["vehicle"]
    assert v["id"] == 201
    assert v["license_plate"] == "8KZX449"
    assert v["color"] == "Black"


def test_vehicle_360_has_citations_and_flock(client):
    body = client.get("/api/vehicle/201/360").json()
    # Vehicle 201 appears in curated citations 6001, 6004 (per mock-data.js)
    assert len(body["citations"]) >= 2
    # Vehicle 201 appears in curated flock scans 7001, 7002, 7009
    assert len(body["flock_scans"]) >= 3
    assert isinstance(body["stolen_flag"], bool)


def test_vehicle_360_persons_cited(client):
    body = client.get("/api/vehicle/201/360").json()
    person_ids = {p["id"] for p in body["persons"]}
    # Curated: vehicle 201 cited by persons 101 (multiple) and 108
    assert 101 in person_ids


def test_vehicle_360_stolen_flag_when_no_stolen_hit(client):
    # Vehicle 201's curated flock scans are all hit_type='warrant' or 'none' — no 'stolen'
    body = client.get("/api/vehicle/201/360").json()
    assert body["stolen_flag"] is False


def test_vehicle_360_404(client):
    assert client.get("/api/vehicle/9999/360").status_code == 404
