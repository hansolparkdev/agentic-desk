from __future__ import annotations

from typing import Any, AsyncIterator

from langchain_core.messages import BaseMessage

from .base import build_llm, build_agent_executor
from .tools.file_ops import create_file, create_directory, move_path, delete_path, list_directory

SYSTEM_PROMPT = """You are the File Manager Agent. Your job is to manage files and directories:
create, move, delete, and organize files and folders.

Rules:
- Always list the target directory first to understand its structure.
- delete_path is high-risk — refuse unless explicitly confirmed by the user.
- Report each action taken clearly.

Respond in Korean."""

_executor: Any = None


def _get_executor() -> Any:
    global _executor
    if _executor is None:
        llm = build_llm()
        tools = [create_file, create_directory, move_path, delete_path, list_directory]
        _executor = build_agent_executor(llm, tools, SYSTEM_PROMPT)
    return _executor


async def run(
    task: str,
    chat_history: list[BaseMessage] | None = None,
) -> AsyncIterator[str]:
    """Execute file manager agent and yield streamed output tokens."""
    executor = _get_executor()
    inputs = {"input": task, "chat_history": chat_history or []}
    async for event in executor.astream_events(inputs, version="v1"):
        if event["event"] == "on_chat_model_stream":
            chunk = event["data"]["chunk"]
            if hasattr(chunk, "content") and chunk.content:
                yield chunk.content
