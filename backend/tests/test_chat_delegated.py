"""agent_status WS 이벤트 delegated_to 필드 포함 확인 테스트."""
from __future__ import annotations

from unittest.mock import patch

import pytest

from app.api.chat import _broadcast_agent_status


@pytest.mark.asyncio
async def test_broadcast_agent_status_no_delegated_to():
    """delegated_to 없으면 payload에 해당 필드 없음."""
    captured: list[dict] = []

    async def fake_send(ws, msg):
        captured.append(msg.model_dump() if hasattr(msg, 'model_dump') else vars(msg))

    with patch("app.api.chat._connections", {"c1": object()}), \
         patch("app.api.chat._send", side_effect=fake_send):
        await _broadcast_agent_status("supervisor", "working")

    assert len(captured) == 1
    payload = captured[0]["payload"]
    assert payload["agent_id"] == "supervisor"
    assert payload["status"] == "working"
    assert "delegated_to" not in payload


@pytest.mark.asyncio
async def test_broadcast_agent_status_with_delegated_to():
    """delegated_to 있으면 payload에 포함된다."""
    captured: list[dict] = []

    async def fake_send(ws, msg):
        captured.append(msg.model_dump() if hasattr(msg, 'model_dump') else vars(msg))

    with patch("app.api.chat._connections", {"c1": object()}), \
         patch("app.api.chat._send", side_effect=fake_send):
        await _broadcast_agent_status("supervisor", "working", delegated_to="installer")

    assert len(captured) == 1
    payload = captured[0]["payload"]
    assert payload["agent_id"] == "supervisor"
    assert payload["status"] == "working"
    assert payload["delegated_to"] == "installer"


@pytest.mark.asyncio
async def test_broadcast_agent_status_multiple_connections():
    """연결된 모든 클라이언트에 전송된다."""
    send_count = 0

    async def fake_send(ws, msg):
        nonlocal send_count
        send_count += 1

    connections = {"c1": object(), "c2": object(), "c3": object()}
    with patch("app.api.chat._connections", connections), \
         patch("app.api.chat._send", side_effect=fake_send):
        await _broadcast_agent_status("installer", "idle")

    assert send_count == 3
