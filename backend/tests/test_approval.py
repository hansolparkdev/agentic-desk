"""Tests for approval service and API."""
from __future__ import annotations

import pytest  # noqa: F401
from fastapi.testclient import TestClient


def test_respond_approval_not_found(client: TestClient) -> None:
    # 존재하지 않는 request_id로 응답하면 404
    res = client.post(
        "/api/approval/nonexistent-id/respond",
        json={"approved": True},
        headers={"Authorization": "Bearer dummy"},
    )
    # DB에 없으면 service가 None 반환 → 404
    assert res.status_code in (404, 422)


def test_approval_service_register_and_resolve() -> None:
    from app.agents.tools.approval import _pending_events, resolve_request, pop_result
    import asyncio

    loop = asyncio.new_event_loop()
    event = asyncio.Event()
    _pending_events["test-id"] = event
    resolve_request("test-id", True)
    result = pop_result("test-id")
    assert result is True
    loop.close()


def test_approval_service_unknown_request() -> None:
    from app.agents.tools.approval import resolve_request
    ok = resolve_request("does-not-exist", True)
    assert ok is False
