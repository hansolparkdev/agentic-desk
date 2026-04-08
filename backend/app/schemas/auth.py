from __future__ import annotations

from pydantic import BaseModel


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str
    username: str
    display_name: str


class MeResponse(BaseModel):
    username: str
    display_name: str


class MessageResponse(BaseModel):
    message: str
