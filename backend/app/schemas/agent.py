from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel

AgentStatus = Literal["idle", "working", "waiting"]
RiskLevel = Literal["low", "medium", "high"]


class AgentCatalogItem(BaseModel):
    agent_id: str
    name: str
    description: str
    capabilities: list[str]
    tools: list[str]
    risk_level: RiskLevel

    model_config = {"from_attributes": True}


class AgentCatalogResponse(BaseModel):
    agents: list[AgentCatalogItem]


class HiredAgentResponse(BaseModel):
    id: int
    agent_id: str
    name: str
    description: str
    capabilities: list[str]
    tools: list[str]
    risk_level: RiskLevel
    status: AgentStatus
    hired_at: datetime

    model_config = {"from_attributes": True}


class HiredAgentsResponse(BaseModel):
    agents: list[HiredAgentResponse]


class HireResponse(BaseModel):
    agent: HiredAgentResponse
    message: str


class FireResponse(BaseModel):
    message: str
