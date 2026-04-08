from __future__ import annotations
from datetime import datetime
from typing import Literal, Any
from pydantic import BaseModel, field_serializer

MessageType = Literal[
    "chat_message",
    "chat_stream",
    "chat_complete",
    "agent_status",
    "approval_request",
    "approval_response",
    "task_progress",
    "tool_event",
    "queue_status",
    "error",
]

SenderType = str  # "user" | agent_id | "system"


class WsMessage(BaseModel):
    type: MessageType
    payload: dict[str, Any] = {}
    timestamp: datetime
    sender: SenderType

    @field_serializer("timestamp")
    def serialize_timestamp(self, value: datetime) -> str:
        return value.isoformat()

    @classmethod
    def make(
        cls,
        type: MessageType,
        payload: dict[str, Any],
        sender: SenderType,
    ) -> "WsMessage":
        return cls(
            type=type,
            payload=payload,
            timestamp=datetime.utcnow(),
            sender=sender,
        )
