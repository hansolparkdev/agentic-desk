from __future__ import annotations

import os
import pytest
from fastapi.testclient import TestClient

# 테스트 환경 설정 — app import 전에 환경변수를 지정해야 settings에 반영됨
os.environ.setdefault("RPG_SESSION_SECRET", "test-secret-for-ci")
os.environ.setdefault("RPG_TEST_PASSWORD", "password123")

from app.models import user as _u, chat as _c, approval as _a, agent as _ag, agent_task as _at  # noqa: F401
from app.core import database as db_module
from app.core.database import Base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app

TEST_DB = "/tmp/agentic_rpg_test.db"

# 테스트 전용 파일 DB로 교체
_test_engine = create_engine(f"sqlite:///{TEST_DB}", connect_args={"check_same_thread": False})
_TestSession = sessionmaker(autocommit=False, autoflush=False, bind=_test_engine)
db_module.engine = _test_engine
db_module.SessionLocal = _TestSession
Base.metadata.create_all(bind=_test_engine)


@pytest.fixture(autouse=True)
def reset_db():
    """각 테스트 전후 테이블 초기화."""
    Base.metadata.drop_all(bind=_test_engine)
    Base.metadata.create_all(bind=_test_engine)
    yield
    Base.metadata.drop_all(bind=_test_engine)
    Base.metadata.create_all(bind=_test_engine)


@pytest.fixture()
def client() -> TestClient:
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def auth_token(client: TestClient) -> str:
    res = client.post("/api/auth/login", json={"username": "admin", "password": "password123"})
    return res.json()["token"]
