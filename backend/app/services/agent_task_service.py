from __future__ import annotations

from datetime import datetime

from sqlalchemy.orm import Session

from ..models.agent_task import AgentTask


def create_task(
    db: Session,
    agent_id: str,
    requester: str,
    content: str,
) -> AgentTask:
    task = AgentTask(
        agent_id=agent_id,
        requester=requester,
        content=content,
        status="running",
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_status(
    db: Session,
    task_id: int,
    status: str,
) -> AgentTask | None:
    task = db.query(AgentTask).filter_by(id=task_id).first()
    if task is None:
        return None
    task.status = status
    if status in ("completed", "failed"):
        task.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task


def get_tasks(db: Session, agent_id: str) -> list[AgentTask]:
    return (
        db.query(AgentTask)
        .filter_by(agent_id=agent_id)
        .order_by(AgentTask.created_at.desc())
        .all()
    )


def clear_tasks(db: Session, agent_id: str) -> int:
    count = (
        db.query(AgentTask)
        .filter_by(agent_id=agent_id)
        .delete()
    )
    db.commit()
    return count
