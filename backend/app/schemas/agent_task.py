from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class AgentTaskSchema(BaseModel):
    id: int
    agent_id: str
    requester: str
    content: str
    status: str
    created_at: datetime
    completed_at: datetime | None

    model_config = {"from_attributes": True}


class AgentTasksResponse(BaseModel):
    tasks: list[AgentTaskSchema]
