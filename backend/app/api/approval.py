from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..schemas.approval import ApprovalRespondRequest, ApprovalRequestResponse
from ..services import approval_service

router = APIRouter()


@router.post(
    "/api/approval/{request_id}/respond",
    response_model=ApprovalRequestResponse,
)
def respond_approval(
    request_id: str,
    body: ApprovalRespondRequest,
    db: Session = Depends(get_db),
) -> ApprovalRequestResponse:
    record = approval_service.respond_to_approval(db, request_id, body.approved)
    if record is None:
        raise HTTPException(status_code=404, detail="Approval request not found or already resolved")
    return ApprovalRequestResponse.model_validate(record)
