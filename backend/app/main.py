from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .core.database import create_tables
from .api import auth, ws as ws_router, chat as chat_router, approval as approval_router, agents as agents_router
from .models import chat as _chat_model, approval as _approval_model, agent as _agent_model, agent_task as _agent_task_model  # noqa: F401 — register tables


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    settings.validate_required()
    create_tables()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Agentic RPG API", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://localhost:5174", "app://.", "file://"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
    app.include_router(ws_router.router, tags=["websocket"])
    app.include_router(chat_router.router, tags=["chat"])
    app.include_router(approval_router.router, tags=["approval"])
    app.include_router(agents_router.router, tags=["agents"])

    return app


app = create_app()
