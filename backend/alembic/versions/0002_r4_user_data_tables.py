"""Add user_reminders, user_packing_items, and user_preferences tables (Phase R4)

Revision ID: 0002_r4_user_data_tables
Revises: 0001_baseline_9_tables
Create Date: 2026-12-21
"""
from alembic import op

revision = "0002_r4_user_data_tables"
down_revision = "0001_baseline_9_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS user_reminders (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            text VARCHAR(300) NOT NULL,
            time_slot VARCHAR(20) NOT NULL DEFAULT '10:00',
            done BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS user_packing_items (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            trip_name VARCHAR(200) NOT NULL DEFAULT 'Umum',
            text VARCHAR(200) NOT NULL,
            checked BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS user_preferences (
            owner_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            mascot_prefs JSONB NOT NULL DEFAULT '{}'::jsonb,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute("CREATE INDEX IF NOT EXISTS idx_user_reminders_owner ON user_reminders (owner_id, done);")
    op.execute("CREATE INDEX IF NOT EXISTS idx_user_packing_owner_trip ON user_packing_items (owner_id, trip_name);")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS user_preferences;")
    op.execute("DROP TABLE IF EXISTS user_packing_items;")
    op.execute("DROP TABLE IF EXISTS user_reminders;")
