# SIKI — Database Design (Phase 0.5)

> **Status:** `PROPOSED` — Pending Owner Approval  
> **Primary Inputs:** `SIKI_PRD.md`, `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `DEC-003`

---

## 1. Database Topology (0.5.1)
- **Engine:** PostgreSQL 17 with `pgvector` (`pgvector/pgvector:pg17`)
- **Isolation (`DEC-003`):** Dedicated Docker container (`siki-postgres`), dedicated database (`siki_db`), dedicated persistent volume (`siki_pgdata`), mapped to host port `5435` (avoiding `5432` and `5434`).

## 2. Entity-Relationship Design (0.5.2)
1. **`projects`** — `id (UUID PK)`, `slug (UNIQUE)`, `name`, `description`, `status`, `classification`, `created_at`, `updated_at`
2. **`records`** — `id (UUID PK)`, `project_id (FK -> projects)`, `category` (`requirement`, `correction`, `analysis`, `proposal`, `decision`, `implementation`, `test`, `issue`, `pending`, `summary`), `title`, `content_md`, `status`, `classification` (`public`, `internal`, `confidential`, `secret`, `personal`), `actor_type` (`owner`, `trusted_agent`, `system`), `source_type`, `source_ref`, `occurred_at`, `recorded_at`, `updated_at`
3. **`decisions`** — `id (UUID PK)`, `project_id (FK)`, `record_id (FK)`, `decision_code (UNIQUE)`, `title`, `rationale`, `approval_status` (`pending`, `approved`, `revise`, `blocked`), `approved_at`
4. **`issues`** — `id (UUID PK)`, `project_id (FK)`, `record_id (FK)`, `severity`, `status`, `root_cause`, `resolution`, `created_at`, `resolved_at`
5. **`daily_summaries`** — `id (UUID PK)`, `project_id (FK)`, `summary_date`, `content_md`, `created_at`
6. **`linkedin_drafts`** — `id (UUID PK)`, `project_id (FK)`, `source_record_ids (JSONB)`, `title`, `draft_md`, `status` (`draft`, `reviewed`, `archived`), `created_at`, `updated_at`
7. **`audit_logs`** — `id (UUID PK)`, `actor_type`, `action`, `target_table`, `target_id`, `details_json (JSONB)`, `created_at`

## 3. Constraints & Indexes (0.5.3)
- `projects(slug)` unique index; `decisions(decision_code)` unique index.
- Composite index on `records(project_id, category, occurred_at DESC)` for fast timeline/context retrieval.
- Index on `records(classification)` to enforce privacy/LLM filtering.
- Future-ready: `pgvector` extension enabled for Phase 6/7 RAG embeddings.

## 4. Data Lifecycle & Privacy (0.5.4)
- **Timestamps:** `occurred_at` tracks when work happened; `recorded_at` tracks persistence time.
- **Privacy:** `secret` and `confidential` records are never exported to external LLMs or LinkedIn drafts.
- **Backup:** Scheduled `pg_dump` to local `backups/` directory (excluded from Git via `.gitignore`).
