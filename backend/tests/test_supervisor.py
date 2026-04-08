"""Tests for supervisor routing logic."""
from __future__ import annotations

import json
import pytest
from unittest.mock import AsyncMock, patch, MagicMock


@pytest.mark.asyncio
async def test_route_returns_dict():
    mock_result = MagicMock()
    mock_result.content = json.dumps({"route": "installer", "task": "install docker"})

    mock_chain = AsyncMock()
    mock_chain.ainvoke = AsyncMock(return_value=mock_result)

    with patch("app.agents.supervisor.ChatOpenAI") as mock_llm_cls:
        mock_llm_cls.return_value = MagicMock()
        with patch("app.agents.supervisor.ChatPromptTemplate") as mock_prompt:
            mock_prompt.from_messages.return_value.__or__ = lambda self, other: mock_chain
            # Use direct import after mocking
            from app.agents import supervisor
            supervisor._llm = None

            with patch.object(supervisor, "_get_llm", return_value=MagicMock()):
                with patch("app.agents.supervisor.ChatPromptTemplate") as pt:
                    chain_mock = AsyncMock()
                    chain_mock.ainvoke = AsyncMock(return_value=mock_result)
                    pt.from_messages.return_value.__or__ = MagicMock(return_value=chain_mock)
                    result = await supervisor.route("install docker")
                    assert isinstance(result, dict)


@pytest.mark.asyncio
async def test_route_fallback_on_bad_json():
    mock_result = MagicMock()
    mock_result.content = "not json"

    with patch("app.agents.supervisor._get_llm") as mock_get_llm:
        mock_llm = MagicMock()
        mock_get_llm.return_value = mock_llm

        mock_chain = AsyncMock()
        mock_chain.ainvoke = AsyncMock(return_value=mock_result)

        with patch("app.agents.supervisor.ChatPromptTemplate") as pt:
            pt.from_messages.return_value.__or__ = MagicMock(return_value=mock_chain)
            from app.agents import supervisor
            result = await supervisor.route("some message")
            assert result.get("route") == "supervisor"
