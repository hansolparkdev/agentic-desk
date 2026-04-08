from __future__ import annotations

import asyncio
import uuid
from dataclasses import dataclass
from typing import Any, Callable, AsyncIterator


@dataclass
class AgentTask:
    task_id: str
    content: str
    chat_history: list[Any]
    response_callback: Callable[[str], Any]

    @classmethod
    def create(
        cls,
        content: str,
        chat_history: list[Any],
        response_callback: Callable[[str], Any],
    ) -> "AgentTask":
        return cls(
            task_id=str(uuid.uuid4()),
            content=content,
            chat_history=chat_history,
            response_callback=response_callback,
        )


class AgentTaskQueue:
    def __init__(self, agent_id: str) -> None:
        self.agent_id = agent_id
        self._queue: asyncio.Queue[AgentTask] = asyncio.Queue()
        self.current_task: AgentTask | None = None
        self._worker_task: asyncio.Task[None] | None = None

    def start_worker(
        self, run_fn: Callable[[str, list[Any]], AsyncIterator[str]]
    ) -> None:
        """Start the background worker loop."""
        if self._worker_task is None or self._worker_task.done():
            self._worker_task = asyncio.create_task(self._worker(run_fn))

    async def enqueue(self, task: AgentTask) -> None:
        """Add a task to the queue."""
        await self._queue.put(task)

    async def _worker(
        self, run_fn: Callable[[str, list[Any]], AsyncIterator[str]]
    ) -> None:
        while True:
            task = await self._queue.get()
            self.current_task = task
            try:
                async for token in run_fn(task.content, task.chat_history):
                    await task.response_callback(token)
            finally:
                self.current_task = None
                self._queue.task_done()

    def get_status(self) -> dict[str, int | str | None]:
        return {
            "pending_count": self._queue.qsize(),
            "current_task": self.current_task.task_id if self.current_task else None,
        }


class TaskQueueManager:
    def __init__(self) -> None:
        self._queues: dict[str, AgentTaskQueue] = {}

    def get_or_create(self, agent_id: str) -> AgentTaskQueue:
        if agent_id not in self._queues:
            self._queues[agent_id] = AgentTaskQueue(agent_id)
        return self._queues[agent_id]

    def get_status(self, agent_id: str) -> dict[str, int | str | None]:
        queue = self._queues.get(agent_id)
        if queue is None:
            return {"pending_count": 0, "current_task": None}
        return queue.get_status()


task_queue_manager = TaskQueueManager()
