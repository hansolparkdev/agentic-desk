"""Tests for chat service and API."""
from __future__ import annotations

import pytest  # noqa: F401
from fastapi.testclient import TestClient

from app.core.database import SessionLocal
from app.services import chat_service


def test_chat_history_empty(client: TestClient) -> None:
    res = client.get("/api/chat/history")
    assert res.status_code == 200
    assert res.json()["messages"] == []


def test_save_and_get_history() -> None:
    db = SessionLocal()
    chat_service.save_message(db, "user", "hello")
    chat_service.save_message(db, "agent", "hi", agent_id="supervisor", agent_name="팀장")
    history = chat_service.get_history(db)
    assert len(history) >= 2
    assert any(m.role == "user" for m in history)
    assert any(m.agent_id == "supervisor" for m in history)
    db.close()


def test_send_message_returns_accepted(client: TestClient) -> None:
    res = client.post(
        "/api/chat/send",
        json={"content": "hello", "target": "supervisor"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "accepted"
    assert "message_id" in data
