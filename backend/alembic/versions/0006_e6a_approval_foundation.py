"""E6A: Add action_proposals table and records.idempotency_key.

Revision ID: 0006_e6a_approval_foundation
Revises: 0005_e1_daily_secretary
Create Date: 2026-12-21
"""

from alembic import op

revision = "0006_e6a_approval_foundation"
down_revision = "0005_e1_daily_secretary"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS action_proposals (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            agent_name VARCHAR(120) NOT NULL DEFAULT 'siki-ai',
            action_type VARCHAR(64) NOT NULL,
            title VARCHAR(255) NOT NULL,
            payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
            status VARCHAR(32) NOT NULL DEFAULT 'pending',
            reason TEXT,
            expires_at TIMESTAMPTZ,
            reviewed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_proposals_owner_status ON action_proposals (owner_id, status)")
    op.execute("ALTER TABLE records ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128)")
    op.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS uq_records_project_idempotency ON records (project_id, idempotency_key) WHERE idempotency_key IS NOT NULL"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS uq_records_project_idempotency")
    op.execute("ALTER TABLE records DROP COLUMN IF EXISTS idempotency_key")
    op.execute("DROP TABLE IF EXISTS action_proposals")
