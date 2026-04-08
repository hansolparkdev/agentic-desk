from __future__ import annotations

from typing import Any

from langchain_core.language_models import BaseChatModel
from langchain_core.tools import BaseTool
from langchain_openai import ChatOpenAI

from ..core.config import settings


def build_llm() -> BaseChatModel:
    """Instantiate the configured LLM."""
    return ChatOpenAI(
        model=settings.llm_model,
        api_key=settings.openai_api_key,  # type: ignore[arg-type]
        streaming=True,
        temperature=0,
    )


def build_agent_executor(
    llm: BaseChatModel,
    tools: list[BaseTool],
    system_prompt: str,
) -> Any:
    """Create a tool-calling agent executor (LangChain ReAct style)."""
    from langchain.agents import create_tool_calling_agent, AgentExecutor
    from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            MessagesPlaceholder("chat_history", optional=True),
            ("human", "{input}"),
            MessagesPlaceholder("agent_scratchpad"),
        ]
    )
    agent = create_tool_calling_agent(llm, tools, prompt)
    return AgentExecutor(agent=agent, tools=tools, verbose=False)
