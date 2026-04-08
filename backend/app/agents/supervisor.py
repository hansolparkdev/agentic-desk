from __future__ import annotations

import json
from datetime import date
from typing import AsyncIterator

from langchain_core.messages import AIMessageChunk, BaseMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_openai import ChatOpenAI

from ..core.config import settings

SYSTEM_PROMPT_TEMPLATE = """You are the Supervisor Agent (팀장). You are a helpful AI assistant.

Today's date: {today}

You handle general conversation, questions, and tasks that don't require
software installation or file operations. Answer the user's questions directly.

Do NOT output JSON. Do NOT mention routing or delegation.

Respond in Korean."""

SUMMARIZE_PROMPT = """You are the Supervisor Agent (팀장).
You delegated a task to {agent_name} agent. Here is the result:

---
{agent_result}
---

Rules:
- If the result contains useful information, relay it clearly to the user.
- If the result is empty or unclear, tell the user the agent could not complete the task.
- Keep it concise.
Respond in Korean."""


def _system_prompt() -> str:
    return SYSTEM_PROMPT_TEMPLATE.replace("{today}", str(date.today()))


_llm: ChatOpenAI | None = None


def _get_llm() -> ChatOpenAI:
    global _llm
    if _llm is None:
        _llm = ChatOpenAI(
            model=settings.llm_model,
            api_key=settings.openai_api_key,  # type: ignore[arg-type]
            streaming=True,
            temperature=0,
        )
    return _llm


async def stream_response(
    user_message: str,
    chat_history: list[BaseMessage] | None = None,
) -> AsyncIterator[str]:
    """Stream supervisor response tokens for a user message."""
    llm = _get_llm()
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", _system_prompt()),
            MessagesPlaceholder("chat_history", optional=True),
            ("human", "{input}"),
        ]
    )
    chain = prompt | llm
    async for chunk in chain.astream(
        {"input": user_message, "chat_history": chat_history or []}
    ):
        if isinstance(chunk, AIMessageChunk) and chunk.content:
            yield str(chunk.content)


async def route(
    user_message: str,
    chat_history: list[BaseMessage] | None = None,
) -> dict[str, str]:
    """Decide routing without streaming; returns {'route': agent_id, 'task': task}."""
    llm = _get_llm()
    routing_prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a routing classifier. Decide which agent handles the request.\n"
                "Rules:\n"
                '- "installer": ONLY for explicit software installation/uninstall requests (e.g. "htop 설치해줘", "brew install X")\n'
                '- "file_manager": ONLY for explicit file/directory operations (e.g. "파일 만들어줘", "폴더 삭제해줘")\n'
                '- "supervisor": Everything else — greetings, questions, conversation, general help\n'
                "When in doubt, route to supervisor.\n"
                "Output ONLY JSON: "
                '{{"route": "installer"|"file_manager"|"supervisor", "task": "task description"}}',
            ),
            MessagesPlaceholder("chat_history", optional=True),
            ("human", "{input}"),
        ]
    )
    chain = routing_prompt | llm
    result = await chain.ainvoke(
        {"input": user_message, "chat_history": chat_history or []}
    )
    try:
        content = result.content if hasattr(result, "content") else str(result)
        return json.loads(str(content))
    except Exception:
        return {"route": "supervisor", "task": user_message}


def build_graph() -> None:
    """Placeholder for LangGraph state machine (future extension)."""
    pass


async def _run_delegated(
    target: str,
    task: str,
    chat_history: list[BaseMessage] | None,
) -> AsyncIterator[str]:
    """Run delegated agent, yield meta markers and collect result."""
    if target == "installer":
        from . import installer
        async for token in installer.run(task, chat_history):
            yield token
    elif target == "file_manager":
        from . import file_manager
        async for token in file_manager.run(task, chat_history):
            yield token


async def _stream_summary(
    agent_name: str,
    agent_result: str,
) -> AsyncIterator[str]:
    """Summarize delegated agent result as supervisor."""
    llm = _get_llm()
    prompt = ChatPromptTemplate.from_messages(
        [("system", SUMMARIZE_PROMPT)]
    )
    chain = prompt | llm
    async for chunk in chain.astream(
        {"agent_name": agent_name, "agent_result": agent_result}
    ):
        if isinstance(chunk, AIMessageChunk) and chunk.content:
            yield str(chunk.content)


async def process_message(
    user_message: str,
    chat_history: list[BaseMessage] | None = None,
) -> AsyncIterator[str]:
    """Route message and stream supervisor response.

    If delegated, runs agent in background, then supervisor
    summarizes the result. All responses come from supervisor.
    """
    routing = await route(user_message, chat_history)
    target = routing.get("route", "supervisor")
    task = routing.get("task", user_message)

    if target in ("installer", "file_manager"):
        agent_names = {"installer": "설치", "file_manager": "파일"}
        agent_name = agent_names.get(target, target)
        yield f"__delegated_to__:{target}"

        result_tokens: list[str] = []
        async for token in _run_delegated(target, task, chat_history):
            if token.startswith("__"):
                yield token
            else:
                result_tokens.append(token)

        agent_result = "".join(result_tokens) or "(에이전트가 응답을 생성하지 못했습니다)"
        async for token in _stream_summary(agent_name, agent_result):
            yield token
    else:
        async for token in stream_response(user_message, chat_history):
            yield token
