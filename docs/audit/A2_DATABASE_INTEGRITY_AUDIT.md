# A2 — Database Integrity Audit

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Schema Inspection (`psql \d+`)

## Actual Runtime Database
- **Version:** `PostgreSQL 17.12 (Debian 17.12-1.pgdg13+1)` (64-bit)
- **Extensions:** `vector 1.0.0`, `pgcrypto 1.3`
- **Tables (9):** `users`, `projects`, `records`, `decisions`, `issues`, `daily_summaries`, `linkedin_drafts`, `audit_logs`, `itineraries`

## Schema vs Documentation Comparison
- **Primary Keys:** All 9 tables have UUID primary keys (`gen_random_uuid()`).
- **Foreign Keys:**
  - `projects.owner_id → users.id` (`ON DELETE CASCADE`)
  - `records.project_id`, `decisions.project_id`, `issues.project_id`, `daily_summaries.project_id`, `linkedin_drafts.project_id → projects.id` (`ON DELETE CASCADE`)
  - `decisions.record_id`, `issues.record_id → records.id` (`ON DELETE SET NULL`)
- **Unique Constraints:** `projects.slug`, `decisions.decision_code`, `(daily_summaries.project_id, summary_date)`, `users.username`, `users.email`.
- **Indexes:** `idx_records_project_cat_occurred`, `idx_records_classification`, `idx_audit_logs_created_at`.

## Findings

| Finding ID | Category | Severity | Evidence | Affected Tables / Files | Potential Impact | Recommended Remediation | Dependencies & Risks | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| DB-01 | Missing Ownership FK | **High** | `itineraries` table has no `owner_id` column | `itineraries`, `db/init/001_schema.sql` | Cannot isolate travel itineraries per user in multi-user mode | Add nullable `owner_id UUID REFERENCES users(id) ON DELETE CASCADE`, backfill, then consider `NOT NULL` | Coordinate with `SEC-03` | High |
| DB-02 | Nullable `projects.owner_id` | **Medium** | `projects.owner_id` is nullable (`Nullable = empty`) to accommodate pre-auth records | `projects` | Legacy rows visible to all users via `OR owner_id IS NULL` | Assign legacy rows to primary owner account, then enforce `NOT NULL` | Coordinate with `SEC-03` | High |
| DB-03 | No Formal Migration Tool | **Medium** | Schema changes were applied via manual `ALTER/CREATE TABLE` commands; no Alembic or version table exists | `db/init/001_schema.sql` | Risk of schema drift between fresh container init and long-lived volume | Adopt **Alembic** with a baseline migration matching current live schema (stamp existing DB, do not drop/recreate) | Requires owner approval before installing Alembic | High |
| DB-04 | Unused Governance Tables | **Low** | `audit_logs`, `decisions`, and `issues` exist in DB but have no active API write routes yet | `audit_logs`, `decisions`, `issues` | Governance audit trail is not yet populated by API/MCP mutations | Wire `audit_logs` inserts on create/update/delete/MCP mutations in future hardening phase | None | High |
| DB-05 | Documentation Lag | **Low** | `docs/DATABASE_DESIGN.md` still lists 7 tables (missing `users`, `itineraries`, `projects.owner_id`, `projects.context_links`, `itineraries.category`) | `docs/DATABASE_DESIGN.md` | Misleading schema reference | Sync `docs/DATABASE_DESIGN.md` after owner approves remediation plan | None | High |
