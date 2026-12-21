"""E2: Add inbox_items table for Smart Capture & Universal Inbox.

Revision ID: 0007_e2_universal_inbox
Revises: 0006_e6a_approval_foundation
Create Date: 2026-12-21
"""

from alembic import op

revision = "0007_e2_universal_inbox"
down_revision = "0006_e6a_approval_foundation"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS inbox_items (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            capture_type VARCHAR(32) NOT NULL DEFAULT 'text',
            raw_content TEXT NOT NULL,
            source_url TEXT,
            content_hash VARCHAR(64) NOT NULL,
            suggested_category VARCHAR(32) NOT NULL DEFAULT 'note',
            status VARCHAR(32) NOT NULL DEFAULT 'pending',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """
    )
    op.execute("CREATE INDEX IF NOT EXISTS ix_inbox_owner_status ON inbox_items (owner_id, status)")
    op.execute("CREATE INDEX IF NOT EXISTS ix_inbox_owner_hash ON inbox_items (owner_id, content_hash)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS inbox_items")
