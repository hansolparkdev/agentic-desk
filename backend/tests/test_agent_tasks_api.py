from __future__ import annotations

from fastapi.testclient import TestClient

from app.core.database import SessionLocal
from app.services import agent_task_service


def _create_task(agent_id: str, requester: str, content: str) -> int:
    db = SessionLocal()
    try:
        task = agent_task_service.create_task(db, agent_id, requester, content)
        return task.id
    finally:
        db.close()


def test_get_agent_tasks_empty(client: TestClient) -> None:
    res = client.get("/api/agents/installer/tasks")
    assert res.status_code == 200
    data = res.json()
    assert data["tasks"] == []


def test_get_agent_tasks_returns_tasks_for_agent(client: TestClient) -> None:
    _create_task("installer", "user", "패키지 설치")
    _create_task("installer", "supervisor", "의존성 설치")
    _create_task("file_manager", "user", "다른 에이전트")

    res = client.get("/api/agents/installer/tasks")
    assert res.status_code == 200
    tasks = res.json()["tasks"]
    assert len(tasks) == 2
    assert all(t["agent_id"] == "installer" for t in tasks)


def test_get_agent_tasks_fields(client: TestClient) -> None:
    task_id = _create_task("installer", "user", "테스트 내용")

    res = client.get("/api/agents/installer/tasks")
    assert res.status_code == 200
    task = res.json()["tasks"][0]
    assert task["id"] == task_id
    assert task["agent_id"] == "installer"
    assert task["requester"] == "user"
    assert task["content"] == "테스트 내용"
    assert task["status"] == "running"
    assert "created_at" in task
    assert task["completed_at"] is None


def test_get_agent_tasks_completed_status(client: TestClient) -> None:
    task_id = _create_task("installer", "user", "완료된 태스크")
    db = SessionLocal()
    try:
        agent_task_service.update_status(db, task_id, "completed")
    finally:
        db.close()

    res = client.get("/api/agents/installer/tasks")
    assert res.status_code == 200
    task = res.json()["tasks"][0]
    assert task["status"] == "completed"
    assert task["completed_at"] is not None


def test_get_agent_tasks_different_agent(client: TestClient) -> None:
    _create_task("installer", "user", "설치 태스크")

    res = client.get("/api/agents/file_manager/tasks")
    assert res.status_code == 200
    assert res.json()["tasks"] == []
