from __future__ import annotations

import asyncio
import pytest

from app.agents.task_queue import AgentTask, AgentTaskQueue, TaskQueueManager


@pytest.mark.asyncio
async def test_enqueue_and_worker_processes_task():
    results: list[str] = []

    async def run_fn(content: str, history: list) -> list[str]:
        yield f"response:{content}"

    queue = AgentTaskQueue("test_agent")
    queue.start_worker(run_fn)

    async def callback(token: str) -> None:
        results.append(token)

    task = AgentTask.create("hello", [], callback)
    await queue.enqueue(task)

    await asyncio.sleep(0.1)
    assert results == ["response:hello"]


@pytest.mark.asyncio
async def test_sequential_processing():
    order: list[str] = []

    async def run_fn(content: str, history: list) -> list[str]:
        await asyncio.sleep(0.05)
        yield content

    queue = AgentTaskQueue("test_agent")
    queue.start_worker(run_fn)

    async def callback(token: str) -> None:
        order.append(token)

    for i in range(3):
        task = AgentTask.create(f"task{i}", [], callback)
        await queue.enqueue(task)

    await asyncio.sleep(0.5)
    assert order == ["task0", "task1", "task2"]


@pytest.mark.asyncio
async def test_get_status_idle():
    queue = AgentTaskQueue("idle_agent")
    status = queue.get_status()
    assert status["pending_count"] == 0
    assert status["current_task"] is None


@pytest.mark.asyncio
async def test_task_queue_manager_get_or_create():
    manager = TaskQueueManager()
    q1 = manager.get_or_create("agent_a")
    q2 = manager.get_or_create("agent_a")
    assert q1 is q2


@pytest.mark.asyncio
async def test_task_queue_manager_get_status_missing():
    manager = TaskQueueManager()
    status = manager.get_status("nonexistent")
    assert status["pending_count"] == 0
    assert status["current_task"] is None


def test_agent_task_create():
    async def cb(t: str) -> None:
        pass

    task = AgentTask.create("test content", [], cb)
    assert task.content == "test content"
    assert task.task_id != ""
    assert task.chat_history == []
