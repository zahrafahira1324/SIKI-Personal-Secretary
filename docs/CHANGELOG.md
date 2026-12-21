# SIKI Changelog

All notable changes to this project will be documented in this file.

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
