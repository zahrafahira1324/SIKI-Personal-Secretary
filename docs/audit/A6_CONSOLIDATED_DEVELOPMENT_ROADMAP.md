# A6 — Consolidated Development Roadmap (Revised)

> **Revision Date:** 2026-12-21  
> **Status:** `REVISED` — Pending Final Owner Approval to start `R0`  
> **Mode:** Planning Only — No implementation performed.  
> **Core Principles:**
> - Preserve all currently working SIKI features and existing stack (no rebuild/replacement without strong technical justification).
> - Ollama and Semantic RAG remain deferred to `R6` and require separate explicit owner approval.
> - Every phase requires: **Acceptance Criteria**, **Test Plan**, **Rollback Plan**, and **Execution Report**.
> - Never start the next phase without explicit owner approval.

## Phase Sequence

### Phase R0 — Backup & Safety Net (`P0`)
- **Objective:** Establish verified, non-destructive database backup & restore capability before any risky security or schema change.
- **Tasks:**
  - Create `scripts/backup_db.ps1` using **timestamped filenames** (`siki_YYYYMMDD_HHMMSS.dump`) that **never overwrite** previous backups.
  - Create `scripts/restore_db.ps1` that restores **exclusively into a separate temporary database/container** (e.g., `siki_restore_test`).
  - **Strictly forbidden:** running restore tests that overwrite the primary development/production database (`siki_db`).
  - Execute initial backup, run isolated restore test, verify row counts across all 9 tables, and document verification results.
- **Existing Files:** `docker-compose.yml`, `.gitignore`, `docs/DEPLOYMENT.md`.
- **New Files:** `scripts/backup_db.ps1`, `scripts/restore_db.ps1`, `docs/audit/R0_RESTORE_VERIFICATION.md`.
- **Dependencies:** Owner approval.
- **Complexity:** Low.
- **Acceptance Criteria:** Timestamped dump created without overwriting prior files; restore succeeds in isolated DB/container; row counts match across all 9 tables; zero secrets committed.
- **Test Plan:** Run `backup_db.ps1` twice (verify 2 distinct timestamped files), check `pg_restore --list`, restore into isolated temp DB, compare table row counts, then drop temp DB.
- **Rollback Plan:** Delete only the newly created scripts/temp DB if needed; primary `siki_db` and `siki_pgdata` remain untouched.
- **Docs:** Update `docs/DEPLOYMENT.md`, `docs/CHANGELOG.md`, and `docs/audit/R0_RESTORE_VERIFICATION.md`.
- **Gate:** Explicit owner `Approve`.

### Phase R1 — Dependency Stabilization & Decision Log Reconciliation (`P0`–`P1`)
- **Objective:** Verify dependency compatibility against actual source code, stabilize requirements files, and reconcile `DEC-001`–`DEC-007` and core docs without arbitrarily renumbering existing IDs.
- **Tasks:**
  - **Verify compatibility against source code** (do NOT blindly assume `.venv` versions are final).
  - Run test suite against candidate pinned versions before updating `backend/requirements.txt` and `backend/requirements-dev.txt`.
  - Add upper bound cap on `mcp_server/requirements.txt` (`mcp>=2.0.0,<3.0.0`).
  - **Reconcile `DEC-001`–`DEC-007`** between `SIKI_PRD.md` and `docs/DECISION_LOG.md` **without arbitrarily renaming IDs already in use**; explicitly document any revised or superseded decisions.
  - Sync `README.md`, `docs/PROJECT_STATUS.md`, and `docs/DATABASE_DESIGN.md` with actual 9-table schema and current features.
- **Existing Files:** `backend/requirements.txt`, `mcp_server/requirements.txt`, `README.md`, `docs/PROJECT_STATUS.md`, `docs/DECISION_LOG.md`, `docs/DATABASE_DESIGN.md`.
- **New Files:** `backend/requirements-dev.txt`.
- **Dependencies:** `R0` completed.
- **Complexity:** Low.
- **Acceptance Criteria:** Compatibility verified and `pytest` passes before finalizing pins; `DEC-001`–`DEC-007` reconciled with superseded status noted; docs match live repo.
- **Test Plan:** Run `pip check`, `pytest -v`, and `mcp_server/server.py` import check.
- **Rollback Plan:** Revert `requirements*.txt` via Git if any compatibility regression is discovered.
- **Gate:** Explicit owner `Approve`.

### Phase R2 — Security, Auth & Data Ownership Hardening (`P0`)
- **Objective:** Close `SEC-01`–`SEC-08` (JWT verification, ownership isolation, MCP service token, field allowlists, safe error messages).
- **Tasks:**
  - R2.1: Signed JWT (`pyjwt` + `SIKI_JWT_SECRET` in `.env`) + `get_current_user` dependency; update frontend `AuthGate` & API calls to send `Authorization: Bearer <token>`.
  - R2.2: **Before backfilling `projects.owner_id`**, identify the primary owner account and **verify ownership of all legacy records**. Ensure a fresh verified `R0` backup exists beforehand. Document rollback SQL before modifying any row.
  - R2.3: Add `owner_id` to `itineraries`, enforce `current_user.id` scoping across all endpoints, replace spoofable `X-User-Id`.
  - R2.4: Add `SIKI_MCP_TOKEN` for `mcp_server/server.py` (scoped `trusted_agent`) and log mutations into `audit_logs`.
  - R2.5: Explicit field allowlists for `PUT` updates; sanitize `/health` error details; tighten CORS config via `.env`.
- **Existing Files:** `backend/app/main.py`, `backend/app/config.py`, `mcp_server/server.py`, `frontend/src/app/page.tsx`, `frontend/src/components/AuthGate.tsx`, `frontend/src/components/ItineraryView.tsx`.
- **New Files:** `backend/app/auth.py`.
- **Dependencies:** `R0` (fresh verified backup mandatory before data backfill) & `R1`.
- **Complexity:** Medium.
- **Acceptance Criteria:** Unauthenticated API calls return `401`; User A cannot read/edit/delete User B's resources (`403`/`404`); MCP authenticates via `SIKI_MCP_TOKEN`; legacy data ownership verified and documented; `audit_logs` records mutations.
- **Test Plan:** Automated auth, expired-token, invalid-token, and cross-user isolation tests in `backend/tests/test_api.py`, plus MCP smoke test.
- **Rollback Plan:** Revert code via Git and restore pre-backfill `siki_db` from timestamped `R0` backup (or run documented reverse `UPDATE` script setting backfilled rows if needed).
- **Gate:** Explicit owner `Approve`.

### Phase R3 — Database Migration Strategy (Alembic) (`P1`)
- **Objective:** Replace manual `ALTER TABLE` changes with reproducible Alembic migrations.
- **Tasks:** Install Alembic; create baseline revision matching live 9-table schema; stamp existing `siki-postgres`; test upgrade/downgrade on a separate temporary DB.
- **Dependencies:** `R0` & `R2`.
- **Complexity:** Medium.
- **Acceptance Criteria:** `alembic current` reports baseline revision without altering live data; dry-run upgrade/downgrade passes on temp DB.
- **Test Plan:** Apply baseline + test revision on isolated `siki_restore_test` DB.
- **Rollback Plan:** Remove Alembic stamp/config and rely on `R0` timestamped dump if needed.
- **Gate:** Explicit owner `Approve`.

### Phase R4 — Complete Core Engineering & Daily Work Features (`P1`–`P2`)
- **Objective:** Persist `localStorage` user data in PostgreSQL, modularize `page.tsx`, and complete `issues`/`decisions`/`audit_logs` + `linkedin_drafts` edit/delete.
- **Dependencies:** `R2` & `R3`.
- **Complexity:** Medium.
- **Acceptance Criteria:** Data syncs across browsers; `page.tsx` modularized cleanly; `audit_logs`, `decisions`, and `issues` exposed in API & UI.
- **Test Plan:** `pytest` API tests + `tsc --noEmit` + manual UI verification.
- **Rollback Plan:** Revert via Git + Alembic downgrade on affected revision if needed.
- **Gate:** Explicit owner `Approve`.

### Phase R5 — Engineering Context & Registry (`P2`)
- **Objective:** Add structured Automation Registry (n8n metadata) and API/Integration Catalog without duplicating external tools.
- **Dependencies:** `R3` & `R4`.
- **Complexity:** Medium.
- **Acceptance Criteria:** Metadata CRUD works cleanly without storing secret values.
- **Test Plan:** `pytest` + `tsc --noEmit`.
- **Rollback Plan:** Alembic downgrade + Git revert.
- **Gate:** Explicit owner `Approve`.

### Phase R6 — Optional Local AI / Semantic RAG (Ollama + `pgvector`) (`P2`–`P3`)
- **Objective:** Evaluate and optionally add local Ollama LLM + `pgvector` semantic embeddings while keeping zero-cost keyword search as fallback.
- **Important:** **Deferred until `R6` and requires separate explicit owner approval.**
- **Dependencies:** `R3`, RAM headroom verification, and separate owner approval.
- **Complexity:** Medium–High.
- **Acceptance Criteria:** Works offline when Ollama is active; gracefully falls back to keyword search when offline.
- **Test Plan:** Benchmark RAM usage + accuracy test with & without Ollama running.
- **Rollback Plan:** Disable via env flag; drop `record_embeddings` via Alembic downgrade.
- **Gate:** Separate explicit owner `Approve`.

### Phase R7 — Future Team Collaboration & Full Docker / VPS Prep (`P3`)
- **Objective:** Wire `backend/Dockerfile` & `frontend/Dockerfile` into `docker-compose.yml`, add reverse proxy/TLS guidance, and evaluate RBAC/shared workspaces.
- **Dependencies:** `R0`–`R4` complete.
- **Complexity:** Medium–High.
- **Acceptance Criteria:** Clean container build & startup on isolated compose stack; security headers and CORS verified.
- **Test Plan:** Container smoke tests & health checks.
- **Rollback Plan:** Keep host dev workflow unchanged until container stack is verified.
- **Gate:** Explicit owner `Approve`.
