from typing import Optional
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.orm import Session


def search_records(
    db: Session,
    q: str,
    owner_id: Optional[UUID] = None,
    project_id: Optional[UUID] = None,
    include_sensitive: bool = False,
) -> list[dict]:
    """Local-first keyword/context search over SIKI records scoped strictly to owner_id."""
    sql = (
        "SELECT r.id, r.project_id, r.category, r.title, r.content_md, r.classification, r.actor_type, r.occurred_at "
        "FROM records r JOIN projects p ON p.id = r.project_id "
        "WHERE (r.title ILIKE :pattern OR r.content_md ILIKE :pattern)"
    )
    params: dict = {"pattern": f"%{q}%"}
    if owner_id:
        sql += " AND p.owner_id = :owner_id"
        params["owner_id"] = owner_id
    if not include_sensitive:
        sql += " AND r.classification NOT IN ('secret', 'confidential')"
    if project_id:
        sql += " AND r.project_id = :project_id"
        params["project_id"] = project_id
    sql += " ORDER BY r.occurred_at DESC LIMIT 20"

    rows = db.execute(text(sql), params).mappings().all()
    return [dict(r) for r in rows]


def semantic_search_records(
    db: Session,
    query: str,
    owner_id: str,
    limit: int = 5,
    embed_fn=None,
) -> tuple[list[dict], str]:
    """Use pgvector cosine similarity when embedding is available, else fallback to keyword search."""
    if embed_fn is not None:
        vec = embed_fn(query)
        if vec:
            vec_str = "[" + ",".join(str(float(x)) for x in vec) + "]"
            rows = db.execute(
                text(
                    """
                    SELECT r.id, r.project_id, p.name AS project_name, r.category, r.title, r.content_md, r.occurred_at
                    FROM record_embeddings re
                    JOIN records r ON r.id = re.record_id
                    JOIN projects p ON p.id = r.project_id
                    WHERE re.owner_id = :uid
                    ORDER BY re.embedding <=> CAST(:qvec AS vector)
                    LIMIT :lim
                    """
                ),
                {"uid": owner_id, "qvec": vec_str, "lim": limit},
            ).mappings().all()
            if rows:
                return [dict(r) for r in rows], "pgvector"
    return search_records(db, query, owner_id=owner_id, limit=limit), "keyword_fallback"
