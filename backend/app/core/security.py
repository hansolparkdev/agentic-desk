from __future__ import annotations

import hashlib
import hmac
import time
from .config import settings

_SEPARATOR = "."


def _sign(payload: str) -> str:
    return hmac.new(
        settings.session_secret.encode(),
        payload.encode(),
        hashlib.sha256,
    ).hexdigest()


def create_session_token(username: str) -> str:
    expire = int(time.time()) + settings.session_expire_hours * 3600
    payload = f"{username}{_SEPARATOR}{expire}"
    signature = _sign(payload)
    return f"{payload}{_SEPARATOR}{signature}"


def verify_session_token(token: str) -> str | None:
    parts = token.split(_SEPARATOR)
    if len(parts) != 3:
        return None
    username, expire_str, signature = parts
    payload = f"{username}{_SEPARATOR}{expire_str}"
    expected = _sign(payload)
    if not hmac.compare_digest(expected, signature):
        return None
    if int(time.time()) > int(expire_str):
        return None
    return username
