"""Add automations and integrations registry tables (Phase R5)

Revision ID: 0003_r5_registry_tables
Revises: 0002_r4_user_data_tables
Create Date: 2026-12-21
"""
from alembic import op

revision = "0003_r5_registry_tables"
down_revision = "0002_r4_user_data_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE IF NOT EXISTS automations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            name VARCHAR(200) NOT NULL,
            platform VARCHAR(50) NOT NULL DEFAULT 'n8n',
            workflow_id VARCHAR(120) DEFAULT '',
            trigger_type VARCHAR(100) DEFAULT '',
            status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'draft', 'archived')),
            url TEXT DEFAULT '',
            notes TEXT DEFAULT '',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS integrations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
            service_name VARCHAR(150) NOT NULL,
            base_url TEXT DEFAULT '',
            env_var_names TEXT DEFAULT '',
            status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'planned', 'paused', 'deprecated')),
            notes TEXT DEFAULT '',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute("CREATE INDEX IF NOT EXISTS idx_automations_owner ON automations (owner_id, status);")
    op.execute("CREATE INDEX IF NOT EXISTS idx_integrations_owner ON integrations (owner_id, status);")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS integrations;")
    op.execute("DROP TABLE IF EXISTS automations;")
