# SIKI — Database Design (Synced with Live Schema — Phase R1)

> **Status:** Synced with live `PostgreSQL 17.12` (`siki-postgres`, port `5435`) on 2026-12-21  
> **Primary Inputs:** `db/init/001_schema.sql`, `docs/audit/A2_DATABASE_INTEGRITY_AUDIT.md`, `DEC-003`

---

## 1. Database Topology
- **Engine:** `PostgreSQL 17.12` (`pgvector/pgvector:pg17`)
- **Extensions:** `vector 1.0.0`, `pgcrypto 1.3`
- **Isolation (`DEC-003`):** Dedicated Docker container (`siki-postgres`), database (`siki_db`), persistent volume (`siki_pgdata`), network (`siki_network`), host port `5435`.

## 2. Live Schema Tables (9 Tables)
1. **`users`** — `id (UUID PK)`, `username (UNIQUE)`, `email (UNIQUE)`, `password_hash`, `created_at`
2. **`projects`** — `id (UUID PK)`, `slug (UNIQUE)`, `name`, `description`, `status`, `classification`, `owner_id (UUID FK -> users, nullable pending R2 backfill)`, `context_links (JSONB DEFAULT '[]')`, `created_at`, `updated_at`
3. **`records`** — `id (UUID PK)`, `project_id (FK -> projects CASCADE)`, `category` (`requirement`, `correction`, `analysis`, `proposal`, `decision`, `implementation`, `test`, `issue`, `pending`, `summary`), `title`, `content_md`, `status`, `classification` (`public`, `internal`, `confidential`, `secret`, `personal`), `actor_type` (`owner`, `trusted_agent`, `system`), `source_type`, `source_ref`, `occurred_at`, `recorded_at`, `updated_at`
4. **`decisions`** — `id (UUID PK)`, `project_id (FK CASCADE)`, `record_id (FK SET NULL)`, `decision_code (UNIQUE)`, `title`, `rationale`, `approval_status` (`pending`, `approved`, `revise`, `blocked`), `approved_at` *(unused by API yet; planned R4)*
5. **`issues`** — `id (UUID PK)`, `project_id (FK CASCADE)`, `record_id (FK SET NULL)`, `severity`, `status`, `root_cause`, `resolution`, `created_at`, `resolved_at` *(unused by API yet; planned R4)*
6. **`daily_summaries`** — `id (UUID PK)`, `project_id (FK CASCADE)`, `summary_date`, `content_md`, `created_at`, `UNIQUE(project_id, summary_date)`
7. **`linkedin_drafts`** — `id (UUID PK)`, `project_id (FK CASCADE)`, `source_record_ids (JSONB)`, `title`, `draft_md`, `status` (`draft`, `reviewed`, `archived`), `created_at`, `updated_at`
8. **`audit_logs`** — `id (UUID PK)`, `actor_type`, `action`, `target_table`, `target_id`, `details_json (JSONB)`, `created_at` *(unused by API yet; planned R2/R4)*
9. **`itineraries`** — `id (UUID PK)`, `trip_name`, `day_number`, `time_slot`, `activity`, `location`, `category` (`DEFAULT 'wisata'`), `notes`, `budget (NUMERIC 12,2)`, `status` (`planned`/`done`), `created_at` *(`owner_id` planned in R2)*

## 3. Indexes
- `idx_records_project_cat_occurred` ON `records (project_id, category, occurred_at DESC)`
- `idx_records_classification` ON `records (classification)`
- `idx_audit_logs_created_at` ON `audit_logs (created_at DESC)`

## 4. Backup & Migration Strategy
- **Backup & Restore:** Verified via `scripts/backup_db.ps1` and `scripts/restore_db.ps1` (`R0`, `docs/audit/R0_RESTORE_VERIFICATION.md`).
- **Migrations:** **Alembic `1.20.1`** initialized in `backend/alembic/` with baseline revision `0001_baseline_9_tables` stamped on live `siki_db` (`R3`, `docs/audit/R3_EXECUTION_REPORT.md`).
