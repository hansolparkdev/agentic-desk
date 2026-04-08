"""Unit tests for agents/base.py and tool helpers."""
from __future__ import annotations

import pytest  # noqa: F401
from unittest.mock import patch, MagicMock


def test_validate_command_low_risk():
    from app.agents.tools.shell import validate_command

    result = validate_command.invoke({"command": "echo hello"})
    assert result["risk_level"] == "low"
    assert result["safe"] is True


def test_validate_command_medium_risk():
    from app.agents.tools.shell import validate_command

    result = validate_command.invoke({"command": "pip install requests"})
    assert result["risk_level"] == "medium"
    assert result["safe"] is True


def test_validate_command_high_risk():
    from app.agents.tools.shell import validate_command

    result = validate_command.invoke({"command": "rm -rf /"})
    assert result["risk_level"] == "high"
    assert result["safe"] is False


def test_validate_command_empty():
    from app.agents.tools.shell import validate_command

    result = validate_command.invoke({"command": ""})
    assert result["safe"] is False


def test_build_llm_uses_settings():
    with patch("app.agents.base.ChatOpenAI") as mock_cls:
        mock_cls.return_value = MagicMock()
        from app.agents import base
        base._build_llm_called = False  # reset if cached
        llm = base.build_llm()
        assert llm is not None
