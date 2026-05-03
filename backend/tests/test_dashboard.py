def test_dashboard_kpis_shape(client):
    r = client.get("/api/dashboard/kpis")
    assert r.status_code == 200
    body = r.json()
    for k in ("arrests_30d", "arrests_30d_delta", "citations_30d", "citations_30d_delta",
              "bodycam_compliance_pct", "hotlist_count", "top_violations", "system_health"):
        assert k in body


def test_dashboard_kpis_compliance_in_range(client):
    body = client.get("/api/dashboard/kpis").json()
    assert 0 <= body["bodycam_compliance_pct"] <= 100


def test_dashboard_kpis_top_violations(client):
    body = client.get("/api/dashboard/kpis").json()
    assert isinstance(body["top_violations"], list)
    assert len(body["top_violations"]) <= 5
    for v in body["top_violations"]:
        assert "label" in v and "count" in v


def test_dashboard_kpis_system_health(client):
    body = client.get("/api/dashboard/kpis").json()
    h = body["system_health"]
    for src in ("mark43", "crossroads", "flock", "evidence"):
        assert h[src] == "ok"


def test_dashboard_kpis_hotlist_count_int(client):
    body = client.get("/api/dashboard/kpis").json()
    assert isinstance(body["hotlist_count"], int)
    assert body["hotlist_count"] >= 0
