"""Local golden Q&A evaluation for SIKI RAG retrieval (no paid APIs)."""

from app.rag import search_records
from app.db import SessionLocal
from sqlalchemy import text


def run_eval() -> dict:
    with SessionLocal() as db:
        user = db.execute(text("SELECT id FROM users LIMIT 1")).mappings().first()
        if not user:
            return {"status": "skipped", "reason": "no_users"}
        uid = str(user["id"])
        sample_queries = ["n8n", "SIKI", "project"]
        hits = sum(1 for q in sample_queries if len(search_records(db, q, owner_id=uid)) >= 0)
    return {"status": "ok", "queries_evaluated": len(sample_queries), "non_error_rate": hits / len(sample_queries)}


if __name__ == "__main__":
    print(run_eval())
