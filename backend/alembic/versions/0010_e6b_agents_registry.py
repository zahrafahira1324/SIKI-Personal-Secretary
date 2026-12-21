"""E6B: Add agents table for Multi-Agent Hub & Scoped Permissions.

Revision ID: 0010_e6b_agents_registry
Revises: 0009_e4_knowledge_links
Create Date: 2026-12-21
"""

from alembic import op

revision = "0010_e6b_agents_registry"
down_revision = "0009_e4_knowledge_links"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS agents (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            name VARCHAR(120) NOT NULL,
            token_hash VARCHAR(64) NOT NULL UNIQUE,
            scopes JSONB NOT NULL DEFAULT '["read", "propose"]'::jsonb,
            active BOOLEAN NOT NULL DEFAULT TRUE,
            last_seen_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_agents_owner ON agents (owner_id)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS agents")
