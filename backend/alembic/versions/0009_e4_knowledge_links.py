"""E4: Add knowledge_links table for Connected Knowledge System.

Revision ID: 0009_e4_knowledge_links
Revises: 0008_e3_work_sessions
Create Date: 2026-12-21
"""

from alembic import op

revision = "0009_e4_knowledge_links"
down_revision = "0008_e3_work_sessions"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS knowledge_links (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            source_type VARCHAR(32) NOT NULL,
            source_id UUID NOT NULL,
            target_type VARCHAR(32) NOT NULL,
            target_id UUID NOT NULL,
            relation_type VARCHAR(64) NOT NULL DEFAULT 'related_to',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (owner_id, source_type, source_id, target_type, target_id, relation_type)
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_klinks_owner_src ON knowledge_links (owner_id, source_id)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS knowledge_links")
