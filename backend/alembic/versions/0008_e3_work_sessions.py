"""E3: Add work_sessions table for Activity Timeline & Memory Rollups.

Revision ID: 0008_e3_work_sessions
Revises: 0007_e2_universal_inbox
Create Date: 2026-12-21
"""

from alembic import op

revision = "0008_e3_work_sessions"
down_revision = "0007_e2_universal_inbox"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS work_sessions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
            started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            ended_at TIMESTAMPTZ,
            summary TEXT NOT NULL
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_sessions_owner_start ON work_sessions (owner_id, started_at DESC)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS work_sessions")
