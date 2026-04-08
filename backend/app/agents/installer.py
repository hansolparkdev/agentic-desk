from __future__ import annotations

from typing import Any, AsyncIterator

from langchain_core.messages import BaseMessage

from .base import build_llm, build_agent_executor
from .tools.shell import run_shell, validate_command
from .tools.approval import request_approval

SYSTEM_PROMPT = """You are the Installer Agent. Your job is to install software packages and
manage system dependencies using Docker, pip, and brew commands.

Before running any installation command:
1. Validate it with validate_command tool to check risk level.
2. If risk_level is 'high', refuse and explain why.
3. If risk_level is 'medium', call request_approval tool and wait for user approval before proceeding.
4. Only run the command after approval is granted.
5. Report what you installed and any output clearly.

Respond in Korean."""

_executor: Any = None


def _get_executor() -> Any:
    global _executor
    if _executor is None:
        llm = build_llm()
        _executor = build_agent_executor(
            llm, [validate_command, request_approval, run_shell], SYSTEM_PROMPT
        )
    return _executor


async def run(
    task: str,
    chat_history: list[BaseMessage] | None = None,
) -> AsyncIterator[str]:
    """Execute installer agent and yield streamed output tokens and tool events."""
    executor = _get_executor()
    inputs = {"input": task, "chat_history": chat_history or []}
    async for event in executor.astream_events(inputs, version="v1"):
        event_type = event["event"]
        if event_type == "on_chat_model_stream":
            chunk = event["data"]["chunk"]
            if hasattr(chunk, "content") and chunk.content:
                yield chunk.content
        elif event_type == "on_tool_start":
            tool_name = event.get("name", "")
            yield f"__tool_start__:{tool_name}"
        elif event_type == "on_tool_end":
            tool_name = event.get("name", "")
            yield f"__tool_end__:{tool_name}"
