"""E1: Add tasks and calendar_events tables for Smart Daily Secretary.

Revision ID: 0005_e1_daily_secretary
Revises: 0004_r6_record_embeddings
Create Date: 2026-12-21
"""

from alembic import op

revision = "0005_e1_daily_secretary"
down_revision = "0004_r6_record_embeddings"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            title VARCHAR(255) NOT NULL,
            notes TEXT,
            status VARCHAR(32) NOT NULL DEFAULT 'todo',
            priority VARCHAR(16) NOT NULL DEFAULT 'medium',
            due_at TIMESTAMPTZ,
            recurrence_rule VARCHAR(64),
            source VARCHAR(32) NOT NULL DEFAULT 'manual',
            completed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_tasks_owner_status ON tasks (owner_id, status)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_tasks_owner_due ON tasks (owner_id, due_at)")

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS calendar_events (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            start_at TIMESTAMPTZ NOT NULL,
            end_at TIMESTAMPTZ,
            all_day BOOLEAN NOT NULL DEFAULT FALSE,
            reminder_minutes INTEGER NOT NULL DEFAULT 15,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_calendar_owner_start ON calendar_events (owner_id, start_at)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS calendar_events")
    op.execute("DROP TABLE IF EXISTS tasks")
