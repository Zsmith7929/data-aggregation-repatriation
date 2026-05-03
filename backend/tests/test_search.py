def test_search_person_by_name(client):
    r = client.get("/api/search?q=Hollander")
    assert r.status_code == 200
    results = r.json()["results"]
    persons = [x for x in results if x["type"] == "person"]
    assert len(persons) >= 1
    p = next(x for x in persons if x["id"] == 101)
    assert p["name"] == "Damian Hollander"
    assert p["dob"] == "1986-04-19"
    assert p["warrants_count"] == 2


def test_search_vehicle_by_plate(client):
    r = client.get("/api/search?q=8KZX")
    assert r.status_code == 200
    results = r.json()["results"]
    vehicles = [x for x in results if x["type"] == "vehicle"]
    v = next(x for x in vehicles if x["id"] == 201)
    assert v["license_plate"] == "8KZX449"
    assert v["color"] == "Black"
    assert "Chevrolet" in v["details"]
    assert "Tahoe" in v["details"]
    assert "2014" in v["details"]


def test_search_vehicle_by_make(client):
    r = client.get("/api/search?q=Tahoe")
    assert any(x["type"] == "vehicle" for x in r.json()["results"])


def test_search_arrest_by_offense(client):
    r = client.get("/api/search?q=DUI")
    results = r.json()["results"]
    # DUI matches arrest narratives ("alcoholic beverage") + violation_type "DUI" on citations
    assert any(x["type"] in ("arrest", "citation") for x in results)


def test_search_empty_query_returns_empty(client):
    # min_length=1 — empty string should 422
    r = client.get("/api/search?q=")
    assert r.status_code == 422


def test_search_no_match(client):
    r = client.get("/api/search?q=zzzzzz_unlikely_match")
    assert r.status_code == 200
    assert r.json()["results"] == []
