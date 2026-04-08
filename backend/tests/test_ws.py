import pytest
import json
from fastapi.testclient import TestClient


def test_ws_connect_without_token(client: TestClient) -> None:
    with client.websocket_connect("/ws") as ws:
        ws.send_json({"token": ""})
        # Server should close with 4001
        with pytest.raises(Exception):
            ws.receive_text()


def test_ws_connect_with_valid_token(client: TestClient, auth_token: str) -> None:
    with client.websocket_connect("/ws") as ws:
        ws.send_json({"token": auth_token})
        data = json.loads(ws.receive_text())
        assert data["type"] == "agent_status"
        assert data["payload"]["status"] == "connected"
        assert data["sender"] == "system"


def test_ws_message_has_timestamp(client: TestClient, auth_token: str) -> None:
    with client.websocket_connect("/ws") as ws:
        ws.send_json({"token": auth_token})
        data = json.loads(ws.receive_text())
        assert "timestamp" in data
        assert data["timestamp"]  # non-empty


def test_ws_invalid_message_returns_error(client: TestClient, auth_token: str) -> None:
    with client.websocket_connect("/ws") as ws:
        ws.send_json({"token": auth_token})
        ws.receive_text()  # consume connected message
        ws.send_text("not-valid-json{{{")
        err = json.loads(ws.receive_text())
        assert err["type"] == "error"
