from __future__ import annotations

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase, Session
from typing import Generator
from .config import settings


DATABASE_URL = f"sqlite:///{settings.db_path}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def create_tables() -> None:
    import app.core.database as _self
    Base.metadata.create_all(bind=_self.engine)


def get_db() -> Generator[Session, None, None]:
    import app.core.database as _self
    db = _self.SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_test_db(url: str = "sqlite:///:memory:") -> None:
    """Replace engine/session with a test database. Call before app import in tests."""
    import app.core.database as _self
    _self.engine = create_engine(url, connect_args={"check_same_thread": False})
    _self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_self.engine)
    Base.metadata.create_all(bind=_self.engine)
