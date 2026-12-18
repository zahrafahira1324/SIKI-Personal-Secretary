from datetime import date
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.orm import Session


def generate_daily_summary(db: Session, project_id: UUID, summary_date: date) -> dict:
    """Aggregate records for a project on a given date into a Markdown daily summary."""
    rows = db.execute(
        text(
            "SELECT category, title, classification FROM records "
            "WHERE project_id = :project_id AND DATE(occurred_at) = :summary_date "
            "ORDER BY occurred_at ASC"
        ),
        {"project_id": project_id, "summary_date": summary_date},
    ).mappings().all()

    if not rows:
        content_md = f"# Daily Summary ({summary_date.isoformat()})\n\nNo records captured on this date."
    else:
        lines = [f"# Daily Summary ({summary_date.isoformat()})", ""]
        for r in rows:
            lines.append(f"- **[{r['category']}]** {r['title']} (`{r['classification']}`)")
        content_md = "\n".join(lines)

    saved = db.execute(
        text(
            "INSERT INTO daily_summaries (project_id, summary_date, content_md) "
            "VALUES (:project_id, :summary_date, :content_md) "
            "ON CONFLICT (project_id, summary_date) DO UPDATE SET content_md = EXCLUDED.content_md "
            "RETURNING id, project_id, summary_date, content_md, created_at"
        ),
        {"project_id": project_id, "summary_date": summary_date, "content_md": content_md},
    ).mappings().first()
    db.commit()
    return dict(saved)
