from __future__ import annotations

import pytest
from sqlalchemy.orm import Session

from app.core import database as db_module
from app.services import agent_task_service


@pytest.fixture()
def db() -> Session:
    session = db_module.SessionLocal()
    try:
        yield session
    finally:
        session.close()


def test_create_task(db: Session) -> None:
    task = agent_task_service.create_task(db, "installer", "user", "패키지 설치해줘")
    assert task.id is not None
    assert task.agent_id == "installer"
    assert task.requester == "user"
    assert task.content == "패키지 설치해줘"
    assert task.status == "running"
    assert task.completed_at is None


def test_create_task_supervisor_requester(db: Session) -> None:
    task = agent_task_service.create_task(db, "installer", "supervisor", "파일 압축해줘")
    assert task.requester == "supervisor"
    assert task.status == "running"


def test_update_status_completed(db: Session) -> None:
    task = agent_task_service.create_task(db, "file_manager", "user", "파일 읽기")
    updated = agent_task_service.update_status(db, task.id, "completed")
    assert updated is not None
    assert updated.status == "completed"
    assert updated.completed_at is not None


def test_update_status_failed(db: Session) -> None:
    task = agent_task_service.create_task(db, "installer", "user", "오류 발생")
    updated = agent_task_service.update_status(db, task.id, "failed")
    assert updated is not None
    assert updated.status == "failed"
    assert updated.completed_at is not None


def test_update_status_not_found(db: Session) -> None:
    result = agent_task_service.update_status(db, 9999, "completed")
    assert result is None


def test_get_tasks_empty(db: Session) -> None:
    tasks = agent_task_service.get_tasks(db, "installer")
    assert tasks == []


def test_get_tasks_returns_for_agent(db: Session) -> None:
    agent_task_service.create_task(db, "installer", "user", "태스크 1")
    agent_task_service.create_task(db, "installer", "supervisor", "태스크 2")
    agent_task_service.create_task(db, "file_manager", "user", "다른 에이전트")

    tasks = agent_task_service.get_tasks(db, "installer")
    assert len(tasks) == 2
    assert all(t.agent_id == "installer" for t in tasks)


def test_get_tasks_ordered_by_created_at_desc(db: Session) -> None:
    agent_task_service.create_task(db, "installer", "user", "첫 번째")
    agent_task_service.create_task(db, "installer", "user", "두 번째")

    tasks = agent_task_service.get_tasks(db, "installer")
    assert tasks[0].content == "두 번째"
    assert tasks[1].content == "첫 번째"
