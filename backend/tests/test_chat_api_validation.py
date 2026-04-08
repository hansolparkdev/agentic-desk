from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch

from app.models.agent import HiredAgent
from app.core.database import SessionLocal


def _hire_agent(agent_id: str, name: str) -> None:
    db = SessionLocal()
    try:
        record = HiredAgent(
            agent_id=agent_id,
            name=name,
            description="test",
            capabilities=[],
            tools=[],
        )
        db.add(record)
        db.commit()
    finally:
        db.close()


async def _empty_stream(content: str, target, history=None):
    yield "response"
    return
    yield  # make it a generator


@pytest.mark.asyncio
async def test_send_message_supervisor_always_allowed(client: TestClient):
    with patch(
        "app.services.chat_service.stream_agent_response",
        side_effect=_empty_stream,
    ):
        res = client.post(
            "/api/chat/send",
            json={"content": "hello", "target": "supervisor"},
        )
    assert res.status_code == 200


@pytest.mark.asyncio
async def test_send_message_unhired_agent_returns_400(client: TestClient):
    res = client.post(
        "/api/chat/send",
        json={"content": "install docker", "target": "installer"},
    )
    assert res.status_code == 400
    assert "고용" in res.json()["detail"]


@pytest.mark.asyncio
async def test_send_message_hired_agent_allowed(client: TestClient):
    _hire_agent("installer", "설치 에이전트")
    with patch(
        "app.services.chat_service.stream_agent_response",
        side_effect=_empty_stream,
    ):
        res = client.post(
            "/api/chat/send",
            json={"content": "install docker", "target": "installer"},
        )
    assert res.status_code == 200


@pytest.mark.asyncio
async def test_send_message_file_manager_unhired_returns_400(client: TestClient):
    res = client.post(
        "/api/chat/send",
        json={"content": "list files", "target": "file_manager"},
    )
    assert res.status_code == 400
