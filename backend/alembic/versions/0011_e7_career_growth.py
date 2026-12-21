"""E7: Add achievements and skills tables for Career Intelligence & Growth.

Revision ID: 0011_e7_career_growth
Revises: 0010_e6b_agents_registry
Create Date: 2026-12-21
"""

from alembic import op

revision = "0011_e7_career_growth"
down_revision = "0010_e6b_agents_registry"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS achievements (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            title VARCHAR(255) NOT NULL,
            impact_md TEXT NOT NULL,
            evidence_record_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
            achieved_at DATE NOT NULL DEFAULT CURRENT_DATE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_achievements_owner ON achievements (owner_id, achieved_at DESC)")

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS skills (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            name VARCHAR(120) NOT NULL,
            category VARCHAR(64) NOT NULL DEFAULT 'engineering',
            level VARCHAR(32) NOT NULL DEFAULT 'practicing',
            last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (owner_id, name)
        )
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS skills")
    op.execute("DROP TABLE IF EXISTS achievements")
