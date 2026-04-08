from __future__ import annotations

import pytest
from langchain_core.messages import HumanMessage, AIMessage
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.chat import ChatMessage
from app.services.chat_service import get_chat_history


def _add_message(db: Session, role: str, content: str, agent_id: str | None = None) -> None:
    msg = ChatMessage(role=role, content=content, agent_id=agent_id)
    db.add(msg)
    db.commit()


@pytest.fixture()
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def test_get_chat_history_converts_user_to_human_message(db: Session):
    _add_message(db, "user", "Hello")
    history = get_chat_history(db, "supervisor")
    assert len(history) == 1
    assert isinstance(history[0], HumanMessage)
    assert history[0].content == "Hello"


def test_get_chat_history_converts_agent_to_ai_message(db: Session):
    _add_message(db, "agent", "Hi there", agent_id="supervisor")
    history = get_chat_history(db, "supervisor")
    assert len(history) == 1
    assert isinstance(history[0], AIMessage)
    assert history[0].content == "Hi there"


def test_get_chat_history_respects_limit(db: Session):
    for i in range(25):
        _add_message(db, "user", f"msg{i}")
    history = get_chat_history(db, "supervisor", limit=20)
    assert len(history) == 20


def test_get_chat_history_empty(db: Session):
    history = get_chat_history(db, "supervisor")
    assert history == []


def test_get_chat_history_ordered_ascending(db: Session):
    _add_message(db, "user", "first")
    _add_message(db, "agent", "second", agent_id="supervisor")
    history = get_chat_history(db, "supervisor")
    assert history[0].content == "first"
    assert history[1].content == "second"


def test_get_chat_history_filters_by_agent_id(db: Session):
    _add_message(db, "user", "user msg")
    _add_message(db, "agent", "installer reply", agent_id="installer")
    _add_message(db, "agent", "file reply", agent_id="file_manager")

    history = get_chat_history(db, "installer")
    contents = [m.content for m in history]
    assert "user msg" in contents
    assert "installer reply" in contents
    assert "file reply" not in contents
