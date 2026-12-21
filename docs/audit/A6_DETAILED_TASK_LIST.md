# A6 — Detailed Task List (Revised Post-Audit Roadmap)

> **Revision Date:** 2026-12-21  
> **Status:** `REVISED` — Pending Final Owner Approval to start `R0`  
> **Priority Key:** `P0` Critical · `P1` Core Daily Use · `P2` Productivity/Engineering · `P3` Advanced/Future

## R0 — Backup & Safety Net (`P0`) — **APPROVED (2026-12-21)**
- [x] `R0.1` Create `scripts/backup_db.ps1` using **timestamped filenames** (`siki_YYYYMMDD_HHMMSS.dump`) that **never overwrite** prior backups (`BKP-01`).
- [x] `R0.2` Create `scripts/restore_db.ps1` that restores **only** into a separate temporary DB/container (never overwrites primary `siki_db`).
- [x] `R0.3` Run initial backup twice to confirm unique timestamped files without overwriting.
- [x] `R0.4` Execute isolated restore test on temp DB (`siki_restore_test`), verify row counts across all 9 tables, and drop temp DB.
- [x] `R0.5` Document verification results in `docs/audit/R0_RESTORE_VERIFICATION.md` and update `docs/DEPLOYMENT.md`.

## R1 — Dependency Stabilization & Decision Log Reconciliation (`P0`–`P1`) — **APPROVED (2026-12-21)**
- [x] `R1.1` Audit and **verify compatibility** of installed vs declared Python dependencies against actual source code (do not assume `.venv` versions are final) (`DEP-01`).
- [x] `R1.2` Run `pytest` and MCP import tests against candidate versions **before** updating requirements files.
- [x] `R1.3` Update `backend/requirements.txt`, create `backend/requirements-dev.txt` (`pytest`, `httpx`), and cap `mcp_server/requirements.txt` (`mcp>=2.0.0,<3.0.0`) (`DEP-02`, `DEP-03`).
- [x] `R1.4` **Reconcile `DEC-001`–`DEC-007`** between `SIKI_PRD.md` and `docs/DECISION_LOG.md` **without arbitrarily replacing existing IDs**; mark revised/superseded decisions explicitly (`A1-DOC-01`).
- [x] `R1.5` Update `README.md`, `docs/PROJECT_STATUS.md`, and `docs/DATABASE_DESIGN.md` to match current 9-table schema and features (`A1-DOC-02`–`04`).

## R2 — Security, Auth & Data Ownership Hardening (`P0`) — **APPROVED (2026-12-21)**
- [x] `R2.1` Add `SIKI_JWT_SECRET` & `SIKI_MCP_TOKEN` keys to `.env.example` and `.env` (local only, never committed) (`SEC-08`).
- [x] `R2.2` Create `backend/app/auth.py` with signed JWT creation, expiry, and `get_current_user` dependency (`SEC-01`).
- [x] `R2.3` Update `AuthGate.tsx` and API calls to send `Authorization: Bearer <token>` and handle `401`.
- [x] `R2.4` Identify primary owner account and **verify ownership of all legacy `projects.owner_id IS NULL` rows** before backfill.
- [x] `R2.5` Confirm fresh timestamped `R0` backup exists and document rollback SQL before modifying any data.
- [x] `R2.6` Add `owner_id` to `itineraries`, backfill verified legacy rows, replace spoofable `X-User-Id`, and enforce strict user scoping (`SEC-02`, `SEC-03`, `DB-01`, `DB-02`).
- [x] `R2.7` Update `mcp_server/server.py` to authenticate via `SIKI_MCP_TOKEN` and log mutations to `audit_logs` (`SEC-07`).
- [x] `R2.8` Add explicit field allowlists for `PUT` updates and sanitize `/health` error output (`SEC-04`, `SEC-05`).
- [x] `R2.9` Add automated auth & cross-user isolation tests in `backend/tests/test_api.py`.

## R3 — Database Migration Strategy (`P1`) — **APPROVED (2026-12-21)**
- [x] `R3.1` Add Alembic to `backend/requirements.txt` and initialize `backend/alembic/`.
- [x] `R3.2` Create baseline revision matching live 9-table schema and stamp existing DB (`DB-03`).
- [x] `R3.3` Verify upgrade/downgrade dry-run on isolated temporary database.

## R4 — Core Engineering & Daily Work Completion (`P1`–`P2`) — **APPROVED (2026-12-21)**
- [x] `R4.1` Migrate `reminders`, `packing_list`, and `mascot_prefs` from `localStorage` to PostgreSQL tables (`BKP-02`).
- [x] `R4.2` Split `frontend/src/app/page.tsx` (1,159 lines) into modular view components.
- [x] `R4.3` Wire `audit_logs`, `decisions`, and `issues` (`severity`, `root_cause`, `resolution`) APIs & UI views (`DB-04`).
- [x] `R4.4` Add Edit/Delete/Status (`draft`/`reviewed`/`archived`) for LinkedIn drafts.
- [x] `R4.5` Add live record/project search to `CommandPalette.tsx` and `.md` download for summaries/standups.

## R5 — Automation & Integration Registry (`P2`) — **APPROVED (2026-12-21)**
- [x] `R5.1` Add `automations` metadata table (n8n workflow ID, trigger, status, link) + UI table/flow view.
- [x] `R5.2` Add `integrations` catalog table (service name, URL, env var names only — never secret values).

## R6 — Optional Local AI / Semantic RAG (`P2`–`P3`) — **APPROVED (2026-12-21)**
- [x] `R6.1` Separate owner approval decision on installing Ollama (`11434`) after RAM headroom check (`AI-01`).
- [x] `R6.2` Add `record_embeddings` (`pgvector`) + optional Ollama client with automatic fallback to keyword search.

## R7 — Full Docker Compose & VPS Readiness (`P3`) — **APPROVED (2026-12-21)**
- [x] `R7.1` Wire `backend/Dockerfile` and `frontend/Dockerfile` into `docker-compose.yml` (`DEP-04`).
- [x] `R7.2` Document VPS reverse proxy, TLS, CORS env config, and backup schedule.
