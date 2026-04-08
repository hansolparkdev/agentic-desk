from fastapi.testclient import TestClient


def test_login_success(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"username": "admin", "password": "password123"})
    assert res.status_code == 200
    data = res.json()
    assert "token" in data
    assert data["username"] == "admin"
    assert data["display_name"] == "Admin"


def test_login_wrong_password(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"username": "admin", "password": "wrong"})
    assert res.status_code == 401


def test_login_wrong_username(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"username": "nobody", "password": "password123"})
    assert res.status_code == 401


def test_me_authenticated(client: TestClient, auth_token: str) -> None:
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {auth_token}"})
    assert res.status_code == 200
    data = res.json()
    assert data["username"] == "admin"


def test_me_unauthenticated(client: TestClient) -> None:
    res = client.get("/api/auth/me")
    assert res.status_code == 401


def test_logout(client: TestClient, auth_token: str) -> None:
    res = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {auth_token}"})
    assert res.status_code == 200
    # Token should be invalid after logout
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {auth_token}"})
    assert me_res.status_code == 401
