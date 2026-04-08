from __future__ import annotations

import asyncio
import uuid
from typing import Any

from langchain_core.tools import tool

# request_id -> asyncio.Event  (set when user responds)
_pending_events: dict[str, asyncio.Event] = {}
# request_id -> bool  (True=approved, False=rejected)
_results: dict[str, bool] = {}


def create_pending_request() -> tuple[str, asyncio.Event]:
    """Register a new approval slot and return (request_id, event)."""
    request_id = str(uuid.uuid4())
    event = asyncio.Event()
    _pending_events[request_id] = event
    return request_id, event


def resolve_request(request_id: str, approved: bool) -> bool:
    """Called by the approval service when the user responds."""
    event = _pending_events.get(request_id)
    if event is None:
        return False
    _results[request_id] = approved
    event.set()
    return True


def pop_result(request_id: str) -> bool | None:
    """Retrieve and clean up the result for a completed request."""
    _pending_events.pop(request_id, None)
    return _results.pop(request_id, None)


async def _broadcast_approval_request(
    request_id: str,
    agent_id: str,
    command: str,
    description: str,
    risk_level: str,
) -> None:
    """Send approval_request event over WebSocket to all connected clients."""
    from ...api.ws import _connections, _send
    from ...schemas.ws import WsMessage

    payload = {
        "request_id": request_id,
        "agent_id": agent_id,
        "command": command,
        "description": description,
        "risk_level": risk_level,
    }
    msg = WsMessage.make("approval_request", payload, agent_id)
    for ws in list(_connections.values()):
        try:
            await _send(ws, msg)
        except Exception:
            pass


@tool
async def request_approval(
    command: str,
    description: str,
    risk_level: str,
    agent_id: str = "installer",
) -> dict[str, Any]:
    """Block until the user approves or rejects a risky action.

    This implements Human-in-the-loop via asyncio.Event.
    Returns {'approved': bool}.
    """
    from ...core.database import SessionLocal
    from ...services.approval_service import create_approval_request

    db = SessionLocal()
    try:
        record, event = create_approval_request(
            db, agent_id, risk_level, command, description
        )
        request_id = record.request_id
    finally:
        db.close()

    await _broadcast_approval_request(request_id, agent_id, command, description, risk_level)

    try:
        await asyncio.wait_for(event.wait(), timeout=300.0)
    except asyncio.TimeoutError:
        pop_result(request_id)
        return {"approved": False, "reason": "timeout"}

    approved = pop_result(request_id)
    return {"approved": bool(approved)}
