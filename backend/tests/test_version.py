def test_version(client):
    r = client.get("/api/version")
    assert r.status_code == 200
    body = r.json()
    assert "commit" in body
    assert "started" in body
    # Default is "dev" when GIT_SHA not set
    assert body["commit"]
