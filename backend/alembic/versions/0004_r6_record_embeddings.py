"""R6: Add record_embeddings table (pgvector) for optional semantic RAG.

Revision ID: 0004_r6_record_embeddings
Revises: 0003_r5_registry_tables
Create Date: 2026-12-21
"""

from alembic import op
import sqlalchemy as sa

revision = "0004_r6_record_embeddings"
down_revision = "0003_r5_registry_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS record_embeddings (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            record_id UUID NOT NULL REFERENCES records(id) ON DELETE CASCADE,
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            model_name VARCHAR(120) NOT NULL,
            content_hash VARCHAR(64) NOT NULL,
            embedding vector(768) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (record_id, model_name)
        )
        """
    )
    op.execute(
        "CREATE INDEX IF NOT EXISTS ix_record_embeddings_owner ON record_embeddings (owner_id)"
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS record_embeddings")
