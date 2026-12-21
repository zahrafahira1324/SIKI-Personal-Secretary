from typing import Optional
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.orm import Session


def search_records(
    db: Session,
    q: str,
    project_id: Optional[UUID] = None,
    include_sensitive: bool = False,
) -> list[dict]:
    """Local-first keyword/context search over SIKI records (title & content_md)."""
    sql = (
        "SELECT id, project_id, category, title, content_md, classification, actor_type, occurred_at "
        "FROM records WHERE (title ILIKE :pattern OR content_md ILIKE :pattern)"
    )
    params: dict = {"pattern": f"%{q}%"}
    if not include_sensitive:
        sql += " AND classification NOT IN ('secret', 'confidential')"
    if project_id:
        sql += " AND project_id = :project_id"
        params["project_id"] = project_id
    sql += " ORDER BY occurred_at DESC LIMIT 20"

    rows = db.execute(text(sql), params).mappings().all()
    return [dict(r) for r in rows]
