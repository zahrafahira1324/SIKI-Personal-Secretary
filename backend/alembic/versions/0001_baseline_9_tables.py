"""Baseline migration matching live 9-table SIKI schema (Phase R3)

Revision ID: 0001_baseline_9_tables
Revises:
Create Date: 2026-12-21
"""
from alembic import op

revision = "0001_baseline_9_tables"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector;")
    op.execute("CREATE EXTENSION IF NOT EXISTS pgcrypto;")

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            username VARCHAR(100) NOT NULL UNIQUE,
            email VARCHAR(200) NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS projects (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            slug VARCHAR(100) NOT NULL UNIQUE,
            name VARCHAR(200) NOT NULL,
            description TEXT,
            status VARCHAR(50) NOT NULL DEFAULT 'active',
            classification VARCHAR(30) NOT NULL DEFAULT 'internal',
            owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
            context_links JSONB NOT NULL DEFAULT '[]'::jsonb,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS records (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            category VARCHAR(40) NOT NULL CHECK (category IN (
                'requirement', 'correction', 'analysis', 'proposal', 'decision',
                'implementation', 'test', 'issue', 'pending', 'summary'
            )),
            title VARCHAR(300) NOT NULL,
            content_md TEXT NOT NULL,
            status VARCHAR(40) NOT NULL DEFAULT 'active',
            classification VARCHAR(30) NOT NULL DEFAULT 'internal' CHECK (classification IN (
                'public', 'internal', 'confidential', 'secret', 'personal'
            )),
            actor_type VARCHAR(30) NOT NULL DEFAULT 'owner' CHECK (actor_type IN (
                'owner', 'trusted_agent', 'system'
            )),
            source_type VARCHAR(50) NOT NULL DEFAULT 'manual',
            source_ref TEXT,
            occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS decisions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            record_id UUID REFERENCES records(id) ON DELETE SET NULL,
            decision_code VARCHAR(50) NOT NULL UNIQUE,
            title VARCHAR(300) NOT NULL,
            rationale TEXT,
            approval_status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (approval_status IN (
                'pending', 'approved', 'revise', 'blocked'
            )),
            approved_at TIMESTAMPTZ
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS issues (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            record_id UUID REFERENCES records(id) ON DELETE SET NULL,
            severity VARCHAR(30) NOT NULL DEFAULT 'medium',
            status VARCHAR(30) NOT NULL DEFAULT 'open',
            root_cause TEXT,
            resolution TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            resolved_at TIMESTAMPTZ
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS daily_summaries (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            summary_date DATE NOT NULL,
            content_md TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (project_id, summary_date)
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS linkedin_drafts (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            source_record_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
            title VARCHAR(300) NOT NULL,
            draft_md TEXT NOT NULL,
            status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (status IN (
                'draft', 'reviewed', 'archived'
            )),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS audit_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            actor_type VARCHAR(30) NOT NULL,
            action VARCHAR(100) NOT NULL,
            target_table VARCHAR(100) NOT NULL,
            target_id UUID,
            details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute(
        """
        CREATE TABLE IF NOT EXISTS itineraries (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
            trip_name VARCHAR(200) NOT NULL,
            day_number INT NOT NULL DEFAULT 1,
            time_slot VARCHAR(20) DEFAULT '',
            activity VARCHAR(300) NOT NULL,
            location VARCHAR(200) DEFAULT '',
            category VARCHAR(40) NOT NULL DEFAULT 'wisata',
            notes TEXT DEFAULT '',
            budget NUMERIC(12, 2) DEFAULT 0,
            status VARCHAR(30) NOT NULL DEFAULT 'planned',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        """
    )

    op.execute("CREATE INDEX IF NOT EXISTS idx_records_project_cat_occurred ON records (project_id, category, occurred_at DESC);")
    op.execute("CREATE INDEX IF NOT EXISTS idx_records_classification ON records (classification);")
    op.execute("CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs (created_at DESC);")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS itineraries;")
    op.execute("DROP TABLE IF EXISTS audit_logs;")
    op.execute("DROP TABLE IF EXISTS linkedin_drafts;")
    op.execute("DROP TABLE IF EXISTS daily_summaries;")
    op.execute("DROP TABLE IF EXISTS issues;")
    op.execute("DROP TABLE IF EXISTS decisions;")
    op.execute("DROP TABLE IF EXISTS records;")
    op.execute("DROP TABLE IF EXISTS projects;")
    op.execute("DROP TABLE IF EXISTS users;")
