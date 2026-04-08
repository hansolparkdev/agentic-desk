from __future__ import annotations

import uuid
from typing import AsyncIterator

from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from sqlalchemy.orm import Session

from ..models.chat import ChatMessage
from ..schemas.chat import ChatTarget, MessageRole


def save_message(
    db: Session,
    role: MessageRole,
    content: str,
    agent_id: str | None = None,
    agent_name: str | None = None,
    target_agent: str | None = None,
) -> ChatMessage:
    """Persist a chat message and return the saved record."""
    msg = ChatMessage(
        role=role,
        content=content,
        agent_id=agent_id,
        agent_name=agent_name,
        target_agent=target_agent,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


def get_chat_history(
    db: Session,
    agent_id: str,
    limit: int = 20,
) -> list[BaseMessage]:
    """Return recent messages for an agent as LangChain message objects."""
    rows = (
        db.query(ChatMessage)
        .filter(
            (ChatMessage.agent_id == agent_id) | (ChatMessage.role == "user")
        )
        .order_by(ChatMessage.id.desc())
        .limit(limit)
        .all()
    )
    rows.reverse()
    result: list[BaseMessage] = []
    for row in rows:
        if row.role == "user":
            result.append(HumanMessage(content=row.content))
        else:
            result.append(AIMessage(content=row.content))
    return result


def get_history(db: Session, limit: int = 100) -> list[ChatMessage]:
    """Return recent chat messages ordered by id ascending."""
    return (
        db.query(ChatMessage)
        .order_by(ChatMessage.id.asc())
        .limit(limit)
        .all()
    )


async def stream_agent_response(
    user_message: str,
    target: ChatTarget,
    chat_history: list[BaseMessage] | None = None,
) -> AsyncIterator[str]:
    """Route to correct agent and stream response tokens."""
    history = chat_history or []
    if target == "supervisor":
        from ..agents import supervisor
        async for token in supervisor.process_message(user_message, history):
            yield token
    elif target == "installer":
        from ..agents import installer
        async for token in installer.run(user_message, history):
            yield token
    elif target == "file_manager":
        from ..agents import file_manager
        async for token in file_manager.run(user_message, history):
            yield token
    else:
        yield "Unknown target agent."


def new_streaming_id() -> str:
    return str(uuid.uuid4())
