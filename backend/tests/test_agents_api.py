"""Tests for /api/agents endpoints."""
from __future__ import annotations

from fastapi.testclient import TestClient


def test_get_catalog(client: TestClient) -> None:
    res = client.get("/api/agents/catalog")
    assert res.status_code == 200
    data = res.json()
    assert "agents" in data
    assert len(data["agents"]) >= 1
    agent_ids = [a["agent_id"] for a in data["agents"]]
    assert "supervisor" in agent_ids


def test_get_catalog_item_shape(client: TestClient) -> None:
    res = client.get("/api/agents/catalog")
    item = res.json()["agents"][0]
    assert "agent_id" in item
    assert "name" in item
    assert "capabilities" in item
    assert "tools" in item
    assert "risk_level" in item


def test_get_hired_empty(client: TestClient) -> None:
    res = client.get("/api/agents/hired")
    assert res.status_code == 200
    assert res.json()["agents"] == []


def test_hire_agent(client: TestClient) -> None:
    res = client.post("/api/agents/supervisor/hire")
    assert res.status_code == 200
    data = res.json()
    assert data["agent"]["agent_id"] == "supervisor"
    assert data["agent"]["status"] == "idle"
    assert "message" in data


def test_hire_unknown_agent(client: TestClient) -> None:
    res = client.post("/api/agents/nonexistent/hire")
    assert res.status_code == 404


def test_hired_list_after_hire(client: TestClient) -> None:
    client.post("/api/agents/installer/hire")
    res = client.get("/api/agents/hired")
    agents = res.json()["agents"]
    assert any(a["agent_id"] == "installer" for a in agents)


def test_fire_agent(client: TestClient) -> None:
    client.post("/api/agents/file_manager/hire")
    res = client.post("/api/agents/file_manager/fire")
    assert res.status_code == 200
    assert "message" in res.json()


def test_fire_not_hired_agent(client: TestClient) -> None:
    res = client.post("/api/agents/supervisor/fire")
    assert res.status_code == 404


def test_get_agent_detail(client: TestClient) -> None:
    res = client.get("/api/agents/supervisor")
    assert res.status_code == 200
    data = res.json()
    assert data["agent_id"] == "supervisor"


def test_get_agent_detail_not_found(client: TestClient) -> None:
    res = client.get("/api/agents/unknown_agent")
    assert res.status_code == 404
