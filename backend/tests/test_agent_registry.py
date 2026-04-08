"""Tests for agent_registry service."""
from __future__ import annotations

from app.core.database import SessionLocal
from app.services import agent_registry


def test_get_catalog_returns_all_agents() -> None:
    catalog = agent_registry.get_catalog()
    assert len(catalog) >= 1
    ids = [a.agent_id for a in catalog]
    assert "supervisor" in ids


def test_get_catalog_item_found() -> None:
    item = agent_registry.get_catalog_item("supervisor")
    assert item is not None
    assert item.name == "팀장"


def test_get_catalog_item_not_found() -> None:
    item = agent_registry.get_catalog_item("nonexistent")
    assert item is None


def test_hire_agent() -> None:
    db = SessionLocal()
    agent = agent_registry.hire(db, "supervisor")
    assert agent is not None
    assert agent.agent_id == "supervisor"
    assert agent.status == "idle"
    db.close()


def test_hire_unknown_agent() -> None:
    db = SessionLocal()
    result = agent_registry.hire(db, "unknown_agent")
    assert result is None
    db.close()


def test_hire_twice_returns_existing() -> None:
    db = SessionLocal()
    first = agent_registry.hire(db, "installer")
    second = agent_registry.hire(db, "installer")
    assert first is not None
    assert second is not None
    assert first.id == second.id
    db.close()


def test_get_hired_returns_list() -> None:
    db = SessionLocal()
    agent_registry.hire(db, "supervisor")
    hired = agent_registry.get_hired(db)
    assert any(a.agent_id == "supervisor" for a in hired)
    db.close()


def test_fire_agent() -> None:
    db = SessionLocal()
    agent_registry.hire(db, "file_manager")
    result = agent_registry.fire(db, "file_manager")
    assert result is True
    assert agent_registry.get_hired_agent(db, "file_manager") is None
    db.close()


def test_fire_not_hired_agent() -> None:
    db = SessionLocal()
    result = agent_registry.fire(db, "not_hired")
    assert result is False
    db.close()
