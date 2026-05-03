def test_login_success(client):
    r = client.post("/api/auth/login", json={"username": "capt.diaz", "password": "demo"})
    assert r.status_code == 200
    body = r.json()
    assert "token" in body
    assert body["user"]["username"] == "capt.diaz"
    assert body["user"]["persona"] == "command"
    assert body["user"]["full_name"] == "Maria Diaz"
    assert body["user"]["badge_number"] == "012-001"


def test_login_bad_password(client):
    r = client.post("/api/auth/login", json={"username": "capt.diaz", "password": "wrong"})
    assert r.status_code == 401


def test_login_unknown_user(client):
    r = client.post("/api/auth/login", json={"username": "nobody", "password": "demo"})
    assert r.status_code == 401


def test_me_with_token(client):
    tok = client.post(
        "/api/auth/login", json={"username": "ofc.okafor", "password": "demo"}
    ).json()["token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert r.status_code == 200
    assert r.json()["username"] == "ofc.okafor"
    assert r.json()["persona"] == "officer"


def test_me_without_token(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_with_garbage_token(client):
    r = client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-real-jwt"})
    assert r.status_code == 401


def test_me_persona_for_analyst(client):
    tok = client.post(
        "/api/auth/login", json={"username": "a.chu", "password": "demo"}
    ).json()["token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert r.json()["persona"] == "analyst"
    assert r.json()["badge_number"] is None
