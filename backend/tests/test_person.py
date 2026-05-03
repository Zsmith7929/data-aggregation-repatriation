def test_person_360_basic(client):
    r = client.get("/api/person/101/360")
    assert r.status_code == 200
    body = r.json()
    p = body["person"]
    assert p["id"] == 101
    assert p["first_name"] == "Damian"
    assert p["last_name"] == "Hollander"
    assert p["warrants"] == ["Failure to Appear — DUI", "Felony Petty Theft"]
    assert p["aliases"] == ["D. Hollins"]
    assert p["threat_level"] == 3


def test_person_360_timeline_arrest_has_officer(client):
    body = client.get("/api/person/101/360").json()
    arrests = [e for e in body["timeline"] if e["event_type"] == "arrest"]
    assert len(arrests) >= 1
    a = arrests[0]
    assert "officer" in a
    assert a["officer"] is not None
    assert "last_name" in a["officer"]


def test_person_360_timeline_citation_has_officer_and_vehicle(client):
    body = client.get("/api/person/101/360").json()
    cits = [e for e in body["timeline"] if e["event_type"] == "citation"]
    assert len(cits) >= 1
    c = cits[0]
    assert c["officer"] is not None
    assert c["vehicle"] is not None
    assert c["vehicle"]["license_plate"]


def test_person_360_timeline_flock_has_vehicle(client):
    body = client.get("/api/person/101/360").json()
    flocks = [e for e in body["timeline"] if e["event_type"] == "flock_scan"]
    if flocks:
        assert flocks[0]["vehicle"] is not None


def test_person_360_timeline_sorted_desc(client):
    body = client.get("/api/person/101/360").json()
    timestamps = [e["timestamp"] for e in body["timeline"]]
    assert timestamps == sorted(timestamps, reverse=True)


def test_person_360_404(client):
    r = client.get("/api/person/9999/360")
    assert r.status_code == 404
