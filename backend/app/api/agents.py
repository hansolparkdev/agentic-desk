from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..core.database import get_db
from ..schemas.agent import (
    AgentCatalogItem,
    AgentCatalogResponse,
    HiredAgentResponse,
    HiredAgentsResponse,
    HireResponse,
    FireResponse,
)
from ..schemas.agent_task import AgentTaskSchema, AgentTasksResponse
from ..services import agent_registry
from ..services import agent_task_service

router = APIRouter()


@router.get("/api/agents/catalog", response_model=AgentCatalogResponse)
def list_catalog() -> AgentCatalogResponse:
    items = agent_registry.get_catalog()
    return AgentCatalogResponse(agents=items)


@router.get("/api/agents/hired", response_model=HiredAgentsResponse)
def list_hired(db: Session = Depends(get_db)) -> HiredAgentsResponse:
    agents = agent_registry.get_hired(db)
    return HiredAgentsResponse(
        agents=[HiredAgentResponse.model_validate(a) for a in agents]
    )


@router.post("/api/agents/{agent_id}/hire", response_model=HireResponse)
def hire_agent(agent_id: str, db: Session = Depends(get_db)) -> HireResponse:
    agent = agent_registry.hire(db, agent_id)
    if agent is None:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_id}' not found in catalog")
    return HireResponse(
        agent=HiredAgentResponse.model_validate(agent),
        message=f"{agent.name} 에이전트를 고용했습니다.",
    )


@router.post("/api/agents/{agent_id}/fire", response_model=FireResponse)
def fire_agent(agent_id: str, db: Session = Depends(get_db)) -> FireResponse:
    success = agent_registry.fire(db, agent_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_id}' is not hired")
    return FireResponse(message="에이전트를 해고했습니다.")


@router.get("/api/agents/{agent_id}/tasks", response_model=AgentTasksResponse)
def get_agent_tasks(agent_id: str, db: Session = Depends(get_db)) -> AgentTasksResponse:
    tasks = agent_task_service.get_tasks(db, agent_id)
    return AgentTasksResponse(tasks=[AgentTaskSchema.model_validate(t) for t in tasks])


@router.delete("/api/agents/{agent_id}/tasks")
def clear_agent_tasks(agent_id: str, db: Session = Depends(get_db)) -> dict[str, int]:
    count = agent_task_service.clear_tasks(db, agent_id)
    return {"deleted": count}


@router.get("/api/agents/{agent_id}", response_model=AgentCatalogItem)
def get_agent_detail(agent_id: str) -> AgentCatalogItem:
    item = agent_registry.get_catalog_item(agent_id)
    if item is None:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_id}' not found")
    return item
