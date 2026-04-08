from __future__ import annotations

from fastapi import APIRouter, HTTPException, Header
from typing import Optional

from ..core.config import settings
from ..core.security import create_session_token, verify_session_token
from ..schemas.auth import LoginRequest, LoginResponse, MeResponse, MessageResponse

router = APIRouter()

_ACTIVE_TOKENS: set[str] = set()


def _get_current_username(authorization: Optional[str]) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.removeprefix("Bearer ")
    if token not in _ACTIVE_TOKENS:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    username = verify_session_token(token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return username


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest) -> LoginResponse:
    if body.username != settings.test_username or body.password != settings.test_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_session_token(body.username)
    _ACTIVE_TOKENS.add(token)
    return LoginResponse(
        token=token,
        username=body.username,
        display_name=body.username.capitalize(),
    )


@router.post("/logout", response_model=MessageResponse)
def logout(authorization: Optional[str] = Header(None)) -> MessageResponse:
    if authorization and authorization.startswith("Bearer "):
        token = authorization.removeprefix("Bearer ")
        _ACTIVE_TOKENS.discard(token)
    return MessageResponse(message="Logged out")


@router.get("/me", response_model=MeResponse)
def me(authorization: Optional[str] = Header(None)) -> MeResponse:
    username = _get_current_username(authorization)
    return MeResponse(username=username, display_name=username.capitalize())
