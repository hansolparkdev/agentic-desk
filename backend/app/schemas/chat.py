from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel


ChatTarget = Literal["supervisor", "installer", "file_manager"]
MessageRole = Literal["user", "agent"]


class SendMessageRequest(BaseModel):
    content: str
    target: ChatTarget = "supervisor"


class ChatMessageResponse(BaseModel):
    id: int
    role: MessageRole
    agent_id: str | None
    agent_name: str | None
    target_agent: str | None
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatHistoryResponse(BaseModel):
    messages: list[ChatMessageResponse]


class StreamChunkPayload(BaseModel):
    message_id: str
    agent_id: str
    delta: str
