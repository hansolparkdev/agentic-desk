from __future__ import annotations

from sqlalchemy.orm import Session

from ..models.agent import HiredAgent
from ..schemas.agent import AgentCatalogItem

AGENT_CATALOG: list[AgentCatalogItem] = [
    AgentCatalogItem(
        agent_id="supervisor",
        name="팀장",
        description="업무를 분석하고 적절한 팀원에게 배분하는 AI 팀장입니다.",
        capabilities=["업무 분석", "작업 라우팅", "결과 요약"],
        tools=["route", "summarize"],
        risk_level="low",
    ),
    AgentCatalogItem(
        agent_id="installer",
        name="설치 에이전트",
        description="소프트웨어 설치 및 패키지 관리를 담당합니다.",
        capabilities=["패키지 설치", "환경 설정", "의존성 관리"],
        tools=["brew", "pip", "docker"],
        risk_level="medium",
    ),
    AgentCatalogItem(
        agent_id="file_manager",
        name="파일 에이전트",
        description="파일 및 디렉토리 작업을 수행합니다.",
        capabilities=["파일 읽기/쓰기", "디렉토리 관리", "파일 검색"],
        tools=["read_file", "write_file", "list_dir"],
        risk_level="medium",
    ),
]

_CATALOG_MAP: dict[str, AgentCatalogItem] = {a.agent_id: a for a in AGENT_CATALOG}


def get_catalog() -> list[AgentCatalogItem]:
    return AGENT_CATALOG


def get_catalog_item(agent_id: str) -> AgentCatalogItem | None:
    return _CATALOG_MAP.get(agent_id)


def get_hired(db: Session) -> list[HiredAgent]:
    return db.query(HiredAgent).order_by(HiredAgent.hired_at.asc()).all()


def get_hired_agent(db: Session, agent_id: str) -> HiredAgent | None:
    return db.query(HiredAgent).filter(HiredAgent.agent_id == agent_id).first()


def hire(db: Session, agent_id: str) -> HiredAgent | None:
    info = get_catalog_item(agent_id)
    if info is None:
        return None
    existing = get_hired_agent(db, agent_id)
    if existing:
        return existing
    agent = HiredAgent(
        agent_id=info.agent_id,
        name=info.name,
        description=info.description,
        capabilities=info.capabilities,
        tools=info.tools,
        risk_level=info.risk_level,
        status="idle",
    )
    db.add(agent)
    db.commit()
    db.refresh(agent)
    return agent


def fire(db: Session, agent_id: str) -> bool:
    agent = get_hired_agent(db, agent_id)
    if agent is None:
        return False
    db.delete(agent)
    db.commit()
    return True
