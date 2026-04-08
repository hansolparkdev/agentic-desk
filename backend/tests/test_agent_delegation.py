from __future__ import annotations

import pytest
from unittest.mock import patch

from app.agents import supervisor


async def _delegating_stream(msg: str, history=None):
    yield "__delegated_to__:installer"
    yield "Installing..."


async def _supervisor_stream(msg: str, history=None):
    yield "Sure, I can help."


@pytest.mark.asyncio
async def test_process_message_delegates_to_installer():
    with patch("app.agents.supervisor.route") as mock_route:
        mock_route.return_value = {"route": "installer", "task": "install docker"}
        with patch("app.agents.installer.run") as mock_run:
            mock_run.return_value = _installer_tokens()
            tokens = []
            async for token in supervisor.process_message("install docker"):
                tokens.append(token)

    assert "__delegated_to__:installer" in tokens


async def _installer_tokens():
    yield "Installing..."


@pytest.mark.asyncio
async def test_process_message_no_delegation_for_supervisor_route():
    with patch("app.agents.supervisor.route") as mock_route:
        mock_route.return_value = {"route": "supervisor", "task": "help"}
        with patch("app.agents.supervisor.stream_response") as mock_stream:
            mock_stream.return_value = _supervisor_tokens()
            tokens = []
            async for token in supervisor.process_message("help"):
                tokens.append(token)

    delegated = [t for t in tokens if t.startswith("__delegated_to__")]
    assert delegated == []
    assert "response token" in tokens


async def _supervisor_tokens():
    yield "response token"


@pytest.mark.asyncio
async def test_process_message_delegates_to_file_manager():
    with patch("app.agents.supervisor.route") as mock_route:
        mock_route.return_value = {"route": "file_manager", "task": "list files"}
        with patch("app.agents.file_manager.run") as mock_run:
            mock_run.return_value = _file_tokens()
            tokens = []
            async for token in supervisor.process_message("list files"):
                tokens.append(token)

    assert "__delegated_to__:file_manager" in tokens


async def _file_tokens():
    yield "Listing files..."
