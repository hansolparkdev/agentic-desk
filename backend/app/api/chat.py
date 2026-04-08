from __future__ import annotations

import asyncio

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..core.database import get_db, SessionLocal
from ..core.security import verify_session_token
from ..models.agent import HiredAgent
from ..schemas.chat import (
    SendMessageRequest,
    ChatMessageResponse,
    ChatHistoryResponse,
    StreamChunkPayload,
)
from ..schemas.ws import WsMessage
from ..services import chat_service, agent_task_service
from ..api.ws import _connections, _send

router = APIRouter()


class SendMessageAck(BaseModel):
    status: str
    message_id: str


async def _get_username(token: str = "") -> str | None:
    return verify_session_token(token)


def _is_hired(db: Session, agent_id: str) -> bool:
    return (
        db.query(HiredAgent).filter_by(agent_id=agent_id).first() is not None
    )


@router.get("/api/chat/history", response_model=ChatHistoryResponse)
def get_history(db: Session = Depends(get_db)) -> ChatHistoryResponse:
    messages = chat_service.get_history(db)
    return ChatHistoryResponse(
        messages=[ChatMessageResponse.model_validate(m) for m in messages]
    )


@router.post("/api/chat/send")
async def send_message(
    body: SendMessageRequest,
    db: Session = Depends(get_db),
) -> JSONResponse:
    if body.target != "supervisor" and not _is_hired(db, body.target):
        raise HTTPException(status_code=400, detail="해당 에이전트가 고용되어 있지 않습니다")

    chat_service.save_message(db, "user", body.content, target_agent=body.target)
    msg_id = chat_service.new_streaming_id()

    asyncio.create_task(
        _process_agent(body.content, body.target, msg_id)
    )

    return JSONResponse({"status": "accepted", "message_id": msg_id})


async def _process_agent(
    content: str, target: str, msg_id: str
) -> None:
    """Background task: run agent and stream via WebSocket."""
    db = SessionLocal()
    delegated_to: str | None = None
    accumulated: list[str] = []
    task_id: int | None = None
    delegated_task_id: int | None = None
    had_error = False
    try:
        await _broadcast_agent_status(target, "working")
        task = agent_task_service.create_task(db, target, "user", content)
        task_id = task.id
        chat_history = chat_service.get_chat_history(db, target)

        async for token in chat_service.stream_agent_response(
            content, target, chat_history
        ):
            if token.startswith("__delegated_to__:"):
                delegated_to = token.split(":", 1)[1]
                await _broadcast_agent_status(target, "working", delegated_to=delegated_to)
                await _broadcast_agent_status(delegated_to, "working")
                delegated_task = agent_task_service.create_task(
                    db, delegated_to, "supervisor", content
                )
                delegated_task_id = delegated_task.id
            elif token.startswith("__tool_start__:"):
                tool_name = token.split(":", 1)[1]
                progress_agent = delegated_to or target
                await _broadcast_tool_progress(msg_id, progress_agent, tool_name, "start")
            elif token.startswith("__tool_end__:"):
                tool_name = token.split(":", 1)[1]
                progress_agent = delegated_to or target
                await _broadcast_tool_progress(msg_id, progress_agent, tool_name, "end")
            else:
                accumulated.append(token)
                await _broadcast_chunk(msg_id, target, token)
    except Exception as exc:
        had_error = True
        error_msg = f"에이전트 처리 중 오류: {exc}"
        accumulated.append(error_msg)
        await _broadcast_chunk(msg_id, target, error_msg)
    finally:
        final_status = "failed" if had_error else "completed"
        if task_id is not None:
            agent_task_service.update_status(db, task_id, final_status)
        if delegated_task_id is not None:
            agent_task_service.update_status(db, delegated_task_id, final_status)
        if delegated_to:
            await _broadcast_agent_status(delegated_to, "idle")
        await _broadcast_agent_status(target, "idle")

        full_content = "".join(accumulated) or "응답을 생성하지 못했습니다."
        agent_label = _agent_name(target)
        chat_service.save_message(
            db, "agent", full_content,
            agent_id=target, agent_name=agent_label,
            target_agent=target,
        )
        await _broadcast_complete(msg_id, target, full_content)
        db.close()


_TOOL_LABELS: dict[str, tuple[str, str]] = {
    "validate_command": ("명령어 검증 중...", "명령어 검증 완료"),
    "request_approval": ("사용자 승인 대기 중...", "승인 처리 완료"),
    "run_shell": ("명령어 실행 중...", "명령어 실행 완료"),
}


async def _broadcast_tool_progress(
    msg_id: str, agent_id: str, tool_name: str, event: str
) -> None:
    labels = _TOOL_LABELS.get(tool_name, (f"{tool_name} 실행 중...", f"{tool_name} 완료"))
    label = labels[0] if event == "start" else labels[1]
    ws_msg = WsMessage.make(
        "tool_event",
        {"message_id": msg_id, "agent_id": agent_id, "tool_name": tool_name, "event": event, "label": label},
        agent_id,
    )
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


async def _broadcast_complete(
    msg_id: str, agent_id: str, content: str
) -> None:
    ws_msg = WsMessage.make(
        "chat_complete",
        {"message_id": msg_id, "agent_id": agent_id, "content": content},
        agent_id,
    )
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


async def _broadcast_chunk(msg_id: str, agent_id: str, token: str) -> None:
    chunk_payload = StreamChunkPayload(message_id=msg_id, agent_id=agent_id, delta=token)
    ws_msg = WsMessage.make("chat_stream", chunk_payload.model_dump(), agent_id)
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


async def _broadcast_agent_status(
    agent_id: str, status: str, delegated_to: str | None = None
) -> None:
    payload: dict = {"agent_id": agent_id, "status": status}
    if delegated_to is not None:
        payload["delegated_to"] = delegated_to
    ws_msg = WsMessage.make("agent_status", payload, agent_id)
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


async def _broadcast_tool_event(
    agent_id: str, tool_name: str, event: str
) -> None:
    ws_msg = WsMessage.make(
        "tool_event",
        {"agent_id": agent_id, "tool_name": tool_name, "event": event},
        agent_id,
    )
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


async def _broadcast_queue_status(
    agent_id: str, status: dict[str, int | str | None]
) -> None:
    payload = {"agent_id": agent_id, **status}
    ws_msg = WsMessage.make("queue_status", payload, agent_id)
    for ws in list(_connections.values()):
        try:
            await _send(ws, ws_msg)
        except Exception:
            pass


def _get_queue_status(agent_id: str) -> dict[str, int | str | None]:
    from ..agents.task_queue import task_queue_manager
    return task_queue_manager.get_status(agent_id)


def _agent_name(target: str) -> str:
    names = {"supervisor": "팀장", "installer": "설치 에이전트", "file_manager": "파일 에이전트"}
    return names.get(target, target)
