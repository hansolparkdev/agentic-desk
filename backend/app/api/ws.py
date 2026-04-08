from __future__ import annotations
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ..core.security import verify_session_token
from ..schemas.ws import WsMessage

router = APIRouter()

_connections: dict[str, WebSocket] = {}


async def _send(ws: WebSocket, msg: WsMessage) -> None:
    await ws.send_text(msg.model_dump_json())


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    await websocket.accept()
    username: str | None = None
    try:
        auth_data = await websocket.receive_json()
        token = auth_data.get("token", "")
        username = verify_session_token(token)
        if not username:
            await websocket.close(code=4001, reason="Unauthorized")
            return

        _connections[username] = websocket
        await _send(
            websocket,
            WsMessage.make("agent_status", {"status": "connected"}, "system"),
        )

        await _handle_messages(websocket, username)

    except WebSocketDisconnect:
        pass
    finally:
        if username and _connections.get(username) is websocket:
            del _connections[username]


async def _handle_messages(websocket: WebSocket, username: str) -> None:
    async for raw in websocket.iter_text():
        try:
            msg = WsMessage.model_validate_json(raw)
            await _broadcast(msg, exclude=username)
        except Exception:
            err = WsMessage.make("error", {"detail": "Invalid message"}, "system")
            await _send(websocket, err)


async def _broadcast(msg: WsMessage, exclude: str | None = None) -> None:
    for uid, ws in list(_connections.items()):
        if uid != exclude:
            try:
                await _send(ws, msg)
            except Exception:
                pass
