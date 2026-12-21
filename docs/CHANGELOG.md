# SIKI Changelog

All notable changes to this project will be documented in this file.

## [E0.2.0] - 2026-12-21
### Added (Documentation & Governance Only)
- Created `docs/audit/SIKI_2.0_DOCUMENTATION_GAP_ANALYSIS.md`.
- Initialized `docs/siki-2.0/` canonical planning set: `SIKI_2.0_MASTER_DEVELOPMENT_PLAN.md`, `SIKI_2.0_MASTER_TASK_LIST.md`, `SIKI_2.0_DEPENDENCY_MAP.md`, `SIKI_2.0_ACCEPTANCE_CRITERIA.md`, and `SIKI_2.0_PORTFOLIO_EVIDENCE_REGISTER.md`.
- Preserved all historical `R0`–`R7` approvals and uncommitted visual changes (`SikiMascot.tsx`, `globals.css`, `SikiAmbient3D.tsx`, etc.). Zero code/DB/Docker/dependency/git changes.

## [E0.1.0] - 2026-12-21
### Revised (Read-Only Documentation Alignment)
- Re-aligned SIKI 2.0 roadmap sequence to `E0 → E1 → E6A → E5 → E2 → E3 → E4 → E6B → E7` with explicit `E6A`/`E6B` and `E4`/`E5` boundaries.
- Applied consistent 5-tier feature status classification across `E0_PRODUCT_AUDIT_REPORT.md` and `E0_FEATURE_GAP_ANALYSIS.md` (preserving historical `R0`–`R7` approvals).
- Added read-only Git uncommitted visual changes review (`KEEP`/`REVIEW`) and removed arbitrary readiness percentage from `E0_PORTFOLIO_READINESS_AND_COMPETENCY_MATRIX.md`.
- Created `docs/audit/E0_DETAILED_TASK_LIST.md` and `docs/audit/E0_REVISION_SUMMARY.md`.

## [E0.0.0] - 2026-12-21
### Added (Read-Only Audit & Planning)
- Completed **SIKI E0 — Product Audit & Experience Assessment** (read-only; zero source, DB, Docker, or dependency changes).
- Created `docs/audit/E0_PRODUCT_AUDIT_REPORT.md`, `docs/audit/E0_FEATURE_GAP_ANALYSIS.md`, `docs/audit/SIKI_2.0_ENHANCEMENT_ROADMAP.md`, `docs/audit/E0_TECHNICAL_RISK_REGISTER.md`, `docs/audit/E0_NAVIGATION_AND_UX_PROPOSAL.md`, and `docs/audit/E0_PORTFOLIO_READINESS_AND_COMPETENCY_MATRIX.md`.
- Marked `E0` as `READY FOR OWNER REVIEW` in `docs/PROJECT_STATUS.md` (preserving `R0`–`R7` as `APPROVED`).

## [R5.0.0] - 2026-12-21
### Added
- Alembic revision `0003_r5_registry_tables` adding `automations` and `integrations` tables (tested upgrade/downgrade/upgrade on isolated `siki_alembic_test`, applied to `siki_db`).
- Added `GET/POST/DELETE /api/v1/automations` and `GET/POST/DELETE /api/v1/integrations` in `backend/app/main.py` with owner scoping & `audit_logs`.
- Created `frontend/src/components/RegistryView.tsx` and wired `Registry` menu into `page.tsx`.

## [R4.0.0] - 2026-12-21
### Added
- Alembic revision `0002_r4_user_data_tables` adding `user_reminders`, `user_packing_items`, and `user_preferences` (tested upgrade/downgrade/upgrade on isolated `siki_alembic_test`, applied to `siki_db`).
- Added R4 Backend APIs: `PUT/DELETE /api/v1/linkedin/drafts/{id}`, `GET/POST/PUT/DELETE /api/v1/reminders`, `GET/POST/PUT/DELETE /api/v1/packing`, `GET/PUT /api/v1/preferences`, `GET/POST /api/v1/decisions`, `GET /api/v1/audit-logs`, `GET/POST /api/v1/issues`.
- Extracted `GovernanceView.tsx` (`Decisions`, `Audit Logs`, `Issue Meta`) and `LinkedInView.tsx` (Edit, Delete, status `draft`/`reviewed`/`archived`), synced `mascot_prefs` to PostgreSQL, added `.md` download for Standup Report, and added live project/record search in `Ctrl+K` Command Palette.

## [R3.0.0] - 2026-12-21
### Added
- Installed `alembic==1.20.1` and initialized `backend/alembic.ini`, `backend/alembic/env.py` (reads repo-root `.env` + supports `SIKI_ALEMBIC_URL` override for isolated tests), and `backend/alembic/versions/0001_baseline_9_tables.py`.
- Verified `upgrade head` and `downgrade base` cleanly on isolated `siki_alembic_test` DB.
- Stamped live `siki_db` at `0001_baseline_9_tables (head)` without altering any live data.
- Added `docs/audit/R3_EXECUTION_REPORT.md` and synced `PROJECT_STATUS.md`, `DATABASE_DESIGN.md`, and `A6_DETAILED_TASK_LIST.md`.

## [R2.0.0] - 2026-12-21
### Security / Added
- Implemented signed HS256 JWT authentication (`backend/app/auth.py`, `pyjwt==2.15.1`), `get_current_user`, and `get_actor` (JWT Bearer or scoped `X-MCP-Token`).
- Generated `SIKI_JWT_SECRET` & `SIKI_MCP_TOKEN` in local gitignored `.env` and documented keys in `.env.example`.
- Added `itineraries.owner_id`, took pre-backfill backup (`backups/siki_20261221_105447.dump`), verified and backfilled `webform-quotation` to primary owner `Fakhirah` (`docs/audit/R2_DATA_OWNERSHIP_BACKFILL.md`).
- Replaced spoofable `X-User-Id` header with verified JWT/MCP ownership scoping across all endpoints and `backend/app/rag.py`.
- Restricted destructive endpoints (`DELETE /projects`, `DELETE /records`, `PUT /projects/*/links`, `PUT/DELETE /itinerary`) to owner JWT only (`PRD:DEC-002`).
- Wired `audit_logs` writes on mutations, added explicit `PUT` field allowlists, sanitized `/health` error detail, and moved CORS origins to `.env`.
- Added `frontend/src/lib/api.ts` (`Authorization: Bearer` + `401` logout handling) and updated `page.tsx`, `ItineraryView.tsx`, and `mcp_server/server.py`.
- Added 8 security & cross-user isolation tests in `backend/tests/test_api.py` (8/8 passed).

## [R1.0.0] - 2026-12-21
### Changed / Added
- Verified Python dependency compatibility (`pip check`, `pytest` 9/9 passed, MCP import OK) before finalizing pins.
- Updated `backend/requirements.txt` (`fastapi==0.168.3`, `starlette==1.10.0`, `pydantic==2.14.4`), created `backend/requirements-dev.txt` (`pytest==9.2.0`, `httpx==0.29.0`), and capped `mcp_server/requirements.txt` (`mcp>=2.0.0,<3.0.0`).
- Reconciled `DEC-001`–`DEC-007` in `docs/DECISION_LOG.md` without renaming existing IDs; marked superseded/revised decisions explicitly.
- Synced `README.md`, `docs/PROJECT_STATUS.md` (`R0 APPROVED`, `R1 READY FOR OWNER REVIEW`), `docs/DATABASE_DESIGN.md` (9 live tables), and `docs/audit/A6_DETAILED_TASK_LIST.md`.
- Saved full report in `docs/audit/R1_EXECUTION_REPORT.md`.

## [R0.1.0] - 2026-12-21
### Added
- Created `scripts/backup_db.ps1` (timestamped, non-overwriting `pg_dump -Fc` to gitignored `backups/`) and `scripts/restore_db.ps1` (strictly isolated restore verification to `siki_restore_test`).
- Completed dual backup test and isolated restore verification across all 9 tables (`docs/audit/R0_RESTORE_VERIFICATION.md`).
- Updated `docs/DEPLOYMENT.md` with verified R0 backup/restore commands.

## [9.7.3] - 2026-12-21
### Fixed
- Added `sleeping` prop to `SikiMascot.tsx` so the mascot closes its eyes (`︶ ︶`) with a tiny sleepy mouth while napping in `PetGameView.tsx`.

## [9.7.2] - 2026-12-21
### Added
- Cute Web Audio API sound effects (`frontend/src/lib/petSounds.ts`) for `PetGameView.tsx`: eating, petting, bouncing ball, dancing, sleeping, reminder chime, and level-up fanfare, with a `🔊 Sound / 🔇 Mute` toggle.

## [9.7.1] - 2026-12-21
### Added
- Rich GSAP animations in `PetGameView.tsx`: flying food props into the mascot's mouth (`chomp` squash/stretch + sparkle burst), bouncing tennis ball with jumping mascot, spinning dance with floating music notes, floating heart bursts on petting, and night-mode dimmed room with `Zzz 🌙` while sleeping.

## [9.7.0] - 2026-12-21
### Added
- **Pou-Style Pet Game & Cute Reminder Buddy** (`frontend/src/components/PetGameView.tsx`): New `Pet & Game` menu featuring Hunger/Happiness/Energy stats, Level & XP progression, feeding (`Stroberi`/`Boba Pink`/`Ramen`/`Cookie`), playing (`Elus`/`Main Bola`/`Joget`/`Tidur`), in-game Wardrobe, GSAP bounce reactions, and a **Reminder Buddy** that rewards `+20 XP & +15% Happiness` when reminders are checked off (plus automatic alerts for pending `issue` records).

## [9.6.1] - 2026-12-21
### Added
- Upgraded Travel Itinerary Planner (`ItineraryView.tsx`): inline Edit, activity categories (`transport`/`hotel`/`food`/`wisata`/`shopping`/`other`), Google Maps links, progress bar, per-trip **Packing List**, and one-click **Copy (WA)** export.

## [9.6.0] - 2026-12-21
### Added
- **Travel Itinerary Planner** (`frontend/src/components/ItineraryView.tsx`): New `Itinerary` menu with `Flowchart` (Day 1 → Day 2 visual cards) and `Table` views, Rupiah budget estimator, done toggle, and trip filter.
- Added `itineraries` table (`db/init/001_schema.sql`) and CRUD endpoints (`GET/POST/PUT/DELETE /api/v1/itinerary`).

## [9.5.0] - 2026-12-21
### Added
- **Drag & Drop `.md` Visualizer** (`frontend/src/components/MdVisualizer.tsx`): Drop any `.md` file to automatically render a visual flow map, summary pills, checklist progress bar, tables, and save directly to Workspace.
- **Enhanced `MarkdownView`** (`frontend/src/components/MarkdownView.tsx`): Added Markdown table rendering, automatic `A -> B -> C` flowchart strips, fenced code blocks, and checklists.
- **Workspace Table View & Filters**: Added clean `Table / Timeline` toggle (`Waktu WIB | Project | Kategori | Judul | Sumber | Aksi`) with Project & Category filters.
- **3-Column Visual Board**: Added `Board` menu (`Issue / Kendala`, `Pending / Rencana`, `Selesai`).

## [9.4.0] - 2026-12-21
### Added
- **Rich Markdown Reader** (`frontend/src/components/MarkdownView.tsx`): Expandable formatted Markdown view in Dashboard, Workspace, Issues, and Knowledge.
- **Project Context Quick Links**: Added `context_links` JSONB column on `projects`, `PUT /api/v1/projects/{project_id}/links`, and inline link manager UI (Strata / n8n / GitHub / Staging).
- **WIB (UTC+7) Timeline & Source Badges**: Records grouped by WIB day (`Hari Ini`, `Kemarin`, date) with `HH:mm WIB` and `🤖 MCP` vs `👤 Manual` badges.
- **Daily Standup / Update Generator**: Added `POST /api/v1/knowledge/standup` and one-click copy UI in Knowledge menu.
- **Smart Mascot Chatbot**: Upgraded `POST /api/v1/chat` and `backend/app/rag.py` to return matching `content_md` snippets, keyword fallback, and WIB timestamps.
### Fixed
- Cleaned duplicated route definitions in `backend/app/main.py` (code hardening).

## [9.3.0] - 2026-12-21
### Added
- Added `Ctrl + K` / `Cmd + K` Command Palette (`frontend/src/components/CommandPalette.tsx`) for instant navigation, theme toggle, data refresh, and mascot customizer.

## [9.2.0] - 2026-12-21
### Added
- Added `PUT /api/v1/records/{record_id}` endpoint and `content_md` in `GET /api/v1/records`.
- Added inline **Edit Record** UI in Workspace/Issues and **📋 Copy** button for LinkedIn drafts.

## [9.1.2] - 2026-12-18
### Added
- Expanded `mcp_server/server.py` with full SIKI Web capabilities (10 tools total: `siki_create_project`, `siki_list_records`, `siki_generate_daily_summary`, `siki_list_daily_summaries`, `siki_generate_linkedin_draft`, `siki_list_linkedin_drafts`, `siki_search`, plus existing `siki_health`, `siki_list_projects`, `siki_create_record`).
- Updated `docs/MCP_SERVER.md`.

## [9.1.1] - 2026-12-18
### Added
- Connected Core UI (`frontend/src/app/page.tsx`) to live FastAPI Backend API (`Dashboard`, `Projects`, `Workspace`, `Issues`, `Knowledge`, `LinkedIn`, `Search`).
- Added `CORSMiddleware` in `backend/app/main.py` for `http://localhost:3001`.

## [9.1.0] - 2026-12-18
### Added
- Added `backend/Dockerfile`, `frontend/Dockerfile`, and `docs/DEPLOYMENT.md` (local dev, containerization, and `pg_dump` backup guide).
- Updated `docs/PROJECT_STATUS.md` to Phase 9.1 (Pending Final Owner Approval).

## [8.1.0] - 2026-12-18
### Added
- Added pytest API integration test suite (`backend/tests/test_api.py`) covering health, projects, records, daily-summary, linkedin drafts, and search.
- Updated `docs/PROJECT_STATUS.md` to Phase 8.1 (Pending Owner Approval).

## [7.1.0] - 2026-12-18
### Added
- Added local-first search & retrieval module (`backend/app/rag.py`) and `GET /api/v1/search` endpoint.
- Updated `docs/PROJECT_STATUS.md` to Phase 7.1 (Pending Owner Approval).

## [6.1.0] - 2026-12-18
### Added
- Added draft-only LinkedIn generator (`backend/app/linkedin.py`) filtering only `public`/`internal` records (`DEC-004`) and `/api/v1/linkedin/drafts` endpoints.
- Updated `docs/PROJECT_STATUS.md` to Phase 6.1 (Pending Owner Approval).

## [5.1.0] - 2026-12-18
### Added
- Added Knowledge Processing module (`backend/app/knowledge.py`) and `/api/v1/knowledge/daily-summary` endpoints.
- Updated `docs/PROJECT_STATUS.md` to Phase 5.1 (Pending Owner Approval).

## [4.1.0] - 2026-12-18
### Added
- Created SIKI MCP Server foundation (`mcp_server/server.py`, `mcp_server/requirements.txt`) with `siki_health`, `siki_list_projects`, and `siki_create_record` tools.
- Created `docs/MCP_SERVER.md` and updated `docs/PROJECT_STATUS.md` to Phase 4.1 (Pending Owner Approval).

## [3.1.0] - 2026-12-18
### Added
- Created Next.js Core UI foundation (`frontend/`) with rose-pink theme, light/dark toggle, collapsible sidebar, and Dashboard layout on port `3001`.
- Created `docs/FRONTEND_UI.md` and updated `docs/PROJECT_STATUS.md` to Phase 3.1 (Pending Owner Approval).

## [2.1.0] - 2026-12-18
### Added
- Created FastAPI backend foundation (`backend/app/main.py`, `db.py`, `config.py`, `requirements.txt`) with `/health`, `/api/v1/projects`, and `/api/v1/records`.
- Created `docs/BACKEND_API.md` and updated `README.md`.
- Updated `docs/PROJECT_STATUS.md` to Phase 2.1 (Pending Owner Approval).

## [1.1.0] - 2026-12-18
### Added
- Created `docker-compose.yml` for isolated `siki-postgres` (`pgvector/pgvector:pg17`, port `5435`, volume `siki_pgdata`, network `siki_network`).
- Created `.env.example` (and local gitignored `.env`).
- Created `db/init/001_schema.sql` with 7 core tables, `vector` & `pgcrypto` extensions, and indexes.
- Started `siki-postgres` (healthy) and verified all 7 tables and extensions.

## [0.5.0] - 2026-12-18
### Added
- Completed Phase 0.5 Database Design (`docs/DATABASE_DESIGN.md`) covering topology, ERD (7 core tables), constraints/indexes, and data lifecycle/privacy.
- Updated `docs/PROJECT_STATUS.md` to Phase 0.5 (Pending Owner Approval).

## [0.4.0] - 2026-12-18
### Added
- Completed Phase 0.4 Architecture & Technology Decisions (`docs/ARCHITECTURE.md`) with proposed stack, port allocation, security architecture, and ADRs (`ADR-001`–`ADR-005`).
- Updated `docs/PROJECT_STATUS.md` to Phase 0.4 (Pending Owner Approval).

## [0.3.0] - 2026-12-18
### Added
- Completed Phase 0.3 Product & Requirements Alignment (`docs/REQUIREMENTS.md`) aligned with `SIKI_PRD.md` and `SIKI_TASK_LIST.md`.
- Linked `SIKI_PRD.md`, `SIKI_TASK_LIST.md`, and `docs/REQUIREMENTS.md` in `docs/MASTER_SPECIFICATION.md`.
- Updated `docs/PROJECT_STATUS.md` to Phase 0.3 (Pending Owner Approval).

## [0.2.0] - 2026-12-02 / 2026-12-03
### Added
- Completed Phase 0.2 read-only Environment Audit and created `docs/ENVIRONMENT_AUDIT.md`.
- Completed Phase 0.2 Targeted Verification (Python/Node exit codes, PostgreSQL/Adminer Docker network & volume inspection, RAM usage, Docker container inventory) and appended findings to `docs/ENVIRONMENT_AUDIT.md`.
- Recorded `DEC-003` (Dedicated, isolated PostgreSQL Docker instance for SIKI) as Approved in `docs/DECISION_LOG.md`.
- Updated `docs/PROJECT_STATUS.md` with Phase 0.2 completion status.

## [0.1.0] - 2026-12-02
### Added
- Initialized project governance (`docs/PROJECT_GOVERNANCE.md`).
- Added development roadmap (`docs/DEVELOPMENT_ROADMAP.md`).
- Added master specification placeholder (`docs/MASTER_SPECIFICATION.md`).
- Added project status tracker (`docs/PROJECT_STATUS.md`), decision log (`docs/DECISION_LOG.md`), and `README.md`.
- Added `.gitignore` covering secrets, Python virtual environments, Node dependencies, build artifacts, local database backups, logs, and temporary files.
- Refined `.gitignore` database rules to exclude backup/dump files (`*backup*.sql`, `*dump*.sql`, `*.sql.gz`, `*.sql.zip`, `*.dump`, `*.bak`, `*.sqlite*`, `*.db`, `backups/`, `pgdata/`) while allowing legitimate SQL schemas and migration scripts to be tracked.
