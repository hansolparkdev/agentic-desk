from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel


RiskLevel = Literal["low", "medium", "high"]
ApprovalStatus = Literal["pending", "approved", "rejected"]


class ApprovalRequestPayload(BaseModel):
    request_id: str
    agent_id: str
    risk_level: RiskLevel
    command: str
    description: str


class ApprovalRespondRequest(BaseModel):
    approved: bool


class ApprovalRequestResponse(BaseModel):
    id: int
    request_id: str
    agent_id: str
    risk_level: RiskLevel
    command: str
    description: str
    status: ApprovalStatus
    created_at: datetime

    model_config = {"from_attributes": True}
