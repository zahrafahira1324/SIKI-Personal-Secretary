import json
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.orm import Session


def generate_linkedin_draft(db: Session, project_id: UUID, title: str) -> dict:
    """Generate a LinkedIn post draft from safe (public/internal) project records. Draft-only per DEC-004."""
    rows = db.execute(
        text(
            "SELECT id, category, title FROM records "
            "WHERE project_id = :project_id AND classification IN ('public', 'internal') "
            "ORDER BY occurred_at DESC LIMIT 5"
        ),
        {"project_id": project_id},
    ).mappings().all()

    record_ids = [str(r["id"]) for r in rows]
    if not rows:
        draft_md = f"## {title}\n\nBuilding and iterating on my personal workspace.\n\n#SoftwareEngineering #BuildInPublic"
    else:
        bullets = "\n".join(f"- {r['title']} ({r['category']})" for r in rows)
        draft_md = f"## {title}\n\nRecent progress:\n{bullets}\n\n#SoftwareEngineering #BuildInPublic"

    saved = db.execute(
        text(
            "INSERT INTO linkedin_drafts (project_id, source_record_ids, title, draft_md, status) "
            "VALUES (:project_id, CAST(:source_record_ids AS jsonb), :title, :draft_md, 'draft') "
            "RETURNING id, project_id, title, draft_md, status, created_at"
        ),
        {
            "project_id": project_id,
            "source_record_ids": json.dumps(record_ids),
            "title": title,
            "draft_md": draft_md,
        },
    ).mappings().first()
    db.commit()
    return dict(saved)
