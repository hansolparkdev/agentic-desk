from __future__ import annotations

import asyncio
import uuid
from sqlalchemy.orm import Session

from ..models.approval import ApprovalRequest
from ..schemas.approval import ApprovalRequestPayload, RiskLevel
from ..agents.tools.approval import _pending_events, resolve_request


def _register_event(request_id: str) -> asyncio.Event:
    """Register an asyncio.Event for the given request_id."""
    event = asyncio.Event()
    _pending_events[request_id] = event
    return event


def create_approval_request(
    db: Session,
    agent_id: str,
    risk_level: RiskLevel,
    command: str,
    description: str,
) -> tuple[ApprovalRequest, asyncio.Event]:
    """Persist an approval request and register async event."""
    request_id = str(uuid.uuid4())
    event = _register_event(request_id)

    record = ApprovalRequest(
        request_id=request_id,
        agent_id=agent_id,
        risk_level=risk_level,
        command=command,
        description=description,
        status="pending",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record, event


def respond_to_approval(
    db: Session, request_id: str, approved: bool
) -> ApprovalRequest | None:
    """Record user response and unblock the waiting agent tool."""
    record = db.query(ApprovalRequest).filter_by(request_id=request_id).first()
    if record is None or record.status != "pending":
        return None
    record.status = "approved" if approved else "rejected"
    db.commit()
    db.refresh(record)
    resolve_request(request_id, approved)
    return record


def get_pending(db: Session) -> list[ApprovalRequest]:
    """Return all pending approval requests."""
    return db.query(ApprovalRequest).filter_by(status="pending").all()


def build_ws_payload(record: ApprovalRequest) -> ApprovalRequestPayload:
    return ApprovalRequestPayload(
        request_id=record.request_id,
        agent_id=record.agent_id,
        risk_level=record.risk_level,  # type: ignore[arg-type]
        command=record.command,
        description=record.description,
    )
