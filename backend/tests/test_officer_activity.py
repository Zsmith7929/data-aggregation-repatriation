def test_officer_activity_basic(client):
    r = client.get("/api/analytics/officer-activity")
    assert r.status_code == 200
    body = r.json()
    rows = body["officer_activity"]
    assert len(rows) >= 12  # at least the curated officers


def test_officer_activity_compliance_in_range(client):
    rows = client.get("/api/analytics/officer-activity").json()["officer_activity"]
    for r in rows:
        assert 0 <= r["compliance"] <= 100, f"bad compliance: {r}"


def test_officer_activity_sorted_desc(client):
    rows = client.get("/api/analytics/officer-activity").json()["officer_activity"]
    sums = [r["arrests"] + r["citations"] for r in rows]
    assert sums == sorted(sums, reverse=True)


def test_officer_activity_has_required_fields(client):
    rows = client.get("/api/analytics/officer-activity").json()["officer_activity"]
    r = rows[0]
    for k in ("id", "first_name", "last_name", "badge_number", "arrests", "citations", "videos", "compliance"):
        assert k in r
