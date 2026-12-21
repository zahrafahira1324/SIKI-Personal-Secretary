import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional
from uuid import UUID

import jwt
from fastapi import Depends, Header, HTTPException
from sqlalchemy import text

from app.config import settings
from app.db import SessionLocal

ALGORITHM = "HS256"


def create_access_token(user_id: str, username: str) -> str:
    if not settings.siki_jwt_secret:
        raise RuntimeError("SIKI_JWT_SECRET must be configured in .env")
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "username": username,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=settings.siki_jwt_expire_hours)).timestamp()),
    }
    return jwt.encode(payload, settings.siki_jwt_secret, algorithm=ALGORITHM)


def _decode_jwt(token: str) -> dict:
    if not settings.siki_jwt_secret:
        raise HTTPException(status_code=500, detail="Server auth configuration missing")
    try:
        return jwt.decode(token, settings.siki_jwt_secret, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired, silakan login ulang")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication token")


def _extract_bearer(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer" and parts[1].strip():
        return parts[1].strip()
    return None


def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    """Strictly requires a valid signed JWT Bearer token."""
    token = _extract_bearer(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")
    claims = _decode_jwt(token)
    user_id = claims.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token subject")
    try:
        uid = UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid token user ID")
    return {"id": uid, "username": claims.get("username", ""), "actor_type": "owner"}


def get_actor(
    authorization: Optional[str] = Header(default=None),
    x_mcp_token: Optional[str] = Header(default=None),
) -> dict:
    """Accepts either a valid user JWT OR a valid scoped MCP service token."""
    if x_mcp_token:
        if not settings.siki_mcp_token or not secrets.compare_digest(x_mcp_token, settings.siki_mcp_token):
            raise HTTPException(status_code=401, detail="Invalid MCP service token")
        with SessionLocal() as db:
            owner = db.execute(
                text("SELECT id, username FROM users ORDER BY created_at ASC LIMIT 1")
            ).mappings().first()
        if not owner:
            raise HTTPException(status_code=401, detail="No owner account configured for MCP")
        return {"id": owner["id"], "username": owner["username"], "actor_type": "trusted_agent"}

    return get_current_user(authorization)


def write_audit_log(
    db,
    actor_type: str,
    action: str,
    target_table: str,
    target_id: Optional[UUID] = None,
    details: Optional[dict] = None,
) -> None:
    """Best-effort structured audit trail entry into audit_logs."""
    import json

    db.execute(
        text(
            "INSERT INTO audit_logs (actor_type, action, target_table, target_id, details_json) "
            "VALUES (:actor_type, :action, :target_table, :target_id, CAST(:details_json AS jsonb))"
        ),
        {
            "actor_type": actor_type,
            "action": action,
            "target_table": target_table,
            "target_id": target_id,
            "details_json": json.dumps(details or {}),
        },
    )
