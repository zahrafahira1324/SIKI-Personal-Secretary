# SIKI E0 — Product Audit & Experience Assessment

**Date:** 2026-12-21  
**Mode:** Comprehensive Read-Only Audit  
**Status:** `READY FOR OWNER REVIEW`  
**Foundation Audited:** `R0`–`R7` (reported `APPROVED`, HEAD commit `0d9aad8` + uncommitted UI visual polish)

---

## 1. Executive Summary
SIKI has a solid, working local-first foundation: FastAPI backend (46 routes), PostgreSQL 17 with `pgvector` managed via Alembic (4 revisions, 15 tables), Next.js 15 / React 19 frontend, 10-tool MCP server, JWT + scoped `X-MCP-Token` auth, `audit_logs`, timestamped backup/restore scripts, and full-stack Docker Compose (`profiles: ["full"]`).

However, auditing the actual code reveals **three critical honesty/completeness gaps** relative to the SIKI 2.0 All-in-One Personal Secretary vision:
1. **R6 AI/RAG is schema + status only:** `backend/app/ai_client.py` defines `generate_chat_reply()` and `backend/app/main.py:20` imports it, but `chat_with_siki` never calls it; `record_embeddings` (`0004_r6_record_embeddings.py`) has zero read/write queries in `backend/app/*.py`.
2. **Missing core Personal Secretary primitives:** No dedicated `tasks`, `calendar_events`, `inbox_items` (universal capture), `action_proposals` (AI approval queue), `agents`, or `knowledge_links` tables exist yet.
3. **Frontend monolith & doc drift:** `frontend/src/app/page.tsx` is still **1,180 lines** (not modularized down below ~400 lines), `NAV_ITEMS` is a flat 12-item list, and several docs (`A6_DETAILED_TASK_LIST.md`, `A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`) are out of sync with `R5`–`R7`.

---

## 2. Documents Reviewed
| Requested Document | Actual File / Status | Notes |
|---|---|---|
| `docs/PROJECT_STATUS.md` | Found | Updated with R0–R7 `APPROVED`; `Pending Work` section still references R1/R2 (stale). |
| `docs/DECISION_LOG.md` | Found | Reconciled `DEC-001`–`DEC-007`, `DEC-R0`, `DEC-R6`. |
| `docs/MASTER_SPECIFICATION.md` | Found | Baseline architecture & specs. |
| `docs/CHANGELOG.md` | Found | Stops at `[R5.0.0]`; missing `R6` and `R7` entries. |
| `docs/GOVERNANCE.md` | **Not Found** | Actual file is `docs/PROJECT_GOVERNANCE.md`. |
| `docs/ROADMAP.md` | **Not Found** | Actual file is `docs/DEVELOPMENT_ROADMAP.md`. |
| `docs/audit/A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md` | Found | Header still says `Pending Final Owner Approval to start R0` (stale). |
| `docs/audit/A6_DETAILED_TASK_LIST.md` | Found | Still marks `R5` as `READY FOR OWNER REVIEW` and `R6`/`R7` unchecked (stale). |
| `docs/audit/R0_TO_R7_FINAL_SUMMARY.md` | Found | Records `R0`–`R7` as `APPROVED`. |
| `docs/audit/R0_RESTORE_VERIFICATION.md` | Found | Documents dual backup + 9/9 table restore verification. |
| `docs/VPS_DEPLOYMENT.md` | Found | Caddy reverse proxy, TLS, CORS, backup cron documented. |

---

## 3. Current Architecture & Code Reality
- **Backend (`backend/app/`):** FastAPI + SQLAlchemy Core (`text()`), 46 route decorators in `backend/app/main.py` (1,090+ lines), `auth.py` (HS256 JWT + `X-MCP-Token`), `rag.py` (keyword search), `ai_client.py` (Ollama status & unused chat helper), `knowledge.py`, `linkedin.py`, `config.py`, `db.py`.
- **Database (Alembic `0001`–`0004`):** 15 tables in dedicated `siki-postgres` (`pgvector/pgvector:pg17`, port `5435`):
  - `0001`: `users`, `projects`, `records`, `decisions`, `issues`, `daily_summaries`, `linkedin_drafts`, `audit_logs`, `itineraries` (9)
  - `0002`: `user_reminders`, `user_packing_items`, `user_preferences` (3)
  - `0003`: `automations`, `integrations` (2)
  - `0004`: `record_embeddings` (`vector(768)`) (1)
- **MCP Server (`mcp_server/server.py`):** 10 tools (`siki_health`, `siki_list_projects`, `siki_create_project`, `siki_list_records`, `siki_create_record`, `siki_generate_daily_summary`, `siki_list_daily_summaries`, `siki_generate_linkedin_draft`, `siki_list_linkedin_drafts`, `siki_search`). Authenticates via `X-MCP-Token`.
- **Frontend (`frontend/src/`):** Next.js `15.1.0`, React `19.0.0`, Tailwind `3.4.17`, `gsap ^3.15.1`, `three` (uncommitted working-tree addition). `page.tsx` is **1,180 lines**; 11 components in `src/components/`: `AuthGate` (187), `CommandPalette` (77), `GovernanceView` (167), `ItineraryView` (533), `LinkedInView` (132), `MarkdownView` (221), `MdVisualizer` (168), `PetGameView` (611), `RegistryView` (233), `SikiAmbient3D` (126, untracked), `SikiMascot` (258).
- **Infrastructure:** `docker-compose.yml` wires `siki-postgres` (default) + `siki-backend` & `siki-frontend` (`profiles: ["full"]`). Backup/restore PowerShell scripts in `scripts/`.

---

## 4. Feature Inventory Summary (5-Tier Status Classification)
> **Status Definitions:** `IMPLEMENTED & VERIFIED` (end-to-end + tests) · `IMPLEMENTED - NOT FULLY VERIFIED` (built, incomplete test proof) · `PARTIALLY IMPLEMENTED` (part of flow built) · `FOUNDATION ONLY` (schema/config/module only) · `PLANNED` (not built).

| Category | Feature | Location | Status | Notes |
|---|---|---|---|---|
| Dashboard & Workspace | Hero Dashboard, Timeline/Table, Board | `page.tsx` | `IMPLEMENTED - NOT FULLY VERIFIED` | Live API wired; `page.tsx` is 1,180 lines; no automated frontend E2E tests yet. |
| Daily Tasks & Planning | Reminders | `PetGameView.tsx`, `/api/v1/reminders` | `PARTIALLY IMPLEMENTED` | Basic title/time/done; lives inside Pet & Game (`E1` elevates it). |
| Daily Tasks & Planning | Tasks, Calendar, Deadlines, Recurring, Reviews | — | `PLANNED` | Target: `E1`. |
| Notes & Documentation | Records + MarkdownView + MdVisualizer | `page.tsx`, `MarkdownView.tsx`, `MdVisualizer.tsx` | `IMPLEMENTED & VERIFIED` | Backend CRUD tested; drag-drop `.md` saves to Workspace. |
| Project Management | Projects + Context Links | `page.tsx`, `/api/v1/projects` | `IMPLEMENTED & VERIFIED` | CRUD & Strata/n8n/GitHub quick links. |
| Activity Tracking | Records (WIB timeline + MCP/Manual badge) | `page.tsx`, `/api/v1/records` | `IMPLEMENTED & VERIFIED` | No work-session or weekly/monthly rollup yet (`E3`). |
| Decision Management | Decisions | `GovernanceView.tsx`, `/api/v1/decisions` | `IMPLEMENTED & VERIFIED` | Create/list works; not linked to `action_proposals` (`E6A`). |
| Automation Registry | n8n / Automation metadata | `RegistryView.tsx`, `/api/v1/automations` | `IMPLEMENTED & VERIFIED` | Tested in `test_r5_registry`. |
| Integration Registry | Service URL + env var names | `RegistryView.tsx`, `/api/v1/integrations` | `IMPLEMENTED & VERIFIED` | Never stores secret values. |
| AI Capabilities | Chatbot (`POST /api/v1/chat`) | `main.py`, `ai_client.py` | `PARTIALLY IMPLEMENTED` | Keyword response works; `generate_chat_reply()` is imported (`main.py:20`) but **unused** (`E5`). |
| RAG & Embeddings | `record_embeddings` (`pgvector`) | `0004_r6_record_embeddings.py` | `FOUNDATION ONLY` | Table & extension exist (`R6` approved historically); **zero read/write queries** in `backend/app/*.py` (`E5`). |
| AI / Approval Queue | `action_proposals` & idempotency | — | `PLANNED` | Target: `E6A`. |
| MCP & Agent Connectivity | 10-tool MCP Server | `mcp_server/server.py` | `IMPLEMENTED & VERIFIED` | Single `X-MCP-Token`; multi-agent registry planned in `E6B`. |
| Security & Permissions | JWT, `owner_id`, `audit_logs`, draft-only LinkedIn | `auth.py`, `main.py` | `IMPLEMENTED & VERIFIED` | 11/11 `pytest` tests passed; per-agent auth planned in `E6B`. |
| Backup & Restore | Timestamped dump & isolated restore | `scripts/backup_db.ps1`, `restore_db.ps1` | `IMPLEMENTED - NOT FULLY VERIFIED` | Verified 9/9 tables at `R0`; 6 new tables (`R4`–`R6`) pending restore test (`E1.2`). |
| Deployment & Infra | Docker Compose `full` profile + VPS guide | `docker-compose.yml`, `docs/VPS_DEPLOYMENT.md` | `FOUNDATION ONLY` | Syntax check passed (`exit 0`); container build/runtime `UNVERIFIED` (`E1.7`). |
| Personal Productivity | Travel Itinerary + Packing + Pet Game | `ItineraryView.tsx`, `PetGameView.tsx` | `IMPLEMENTED - NOT FULLY VERIFIED` | Backend CRUD tested; no automated UI tests. |
| Career & Achievement | LinkedIn Drafts (draft/reviewed/archived) | `LinkedInView.tsx`, `/api/v1/linkedin/drafts` | `IMPLEMENTED & VERIFIED` | Draft-only; `achievements`/`skills` planned in `E7`. |

---

## 4B. Uncommitted Git & Visual Changes Review (Read-Only)
| File / Change | Diff / Purpose | Dependency | Visual Fit | Recommendation |
|---|---|---|---|---|
| `frontend/src/components/SikiAmbient3D.tsx` *(untracked)* | Procedural Three.js rose/sky particles + wireframe orbs (`pointer-events-none`) | `three`, `@types/three` | Good fit (subtle parallax), needs low-power toggle | **`REVIEW`** |
| `frontend/src/components/SikiMascot.tsx` | 3D magnetic tilt, aurora glow, squash/stretch click, `overflow-visible` SVG clipping fix | `gsap` (existing) | Strong fit (fixes cropped floating notes) | **`KEEP`** |
| `frontend/src/app/globals.css` | Smooth scroll, rose/sky scrollbar, `.siki-glass` & `.siki-card-hover` utilities | Pure CSS | Strong fit | **`KEEP`** |
| `frontend/src/app/layout.tsx` | Mounts `<SikiAmbient3D />` behind `<div className="relative z-10">` | `SikiAmbient3D.tsx` | Depends on `SikiAmbient3D.tsx` decision | **`REVIEW`** |
| `frontend/package.json` & `package-lock.json` | Adds `three` & `@types/three` (`+60` lockfile lines) | `SikiAmbient3D.tsx` | Increases bundle size slightly | **`REVIEW`** |
| `frontend/tsconfig.tsbuildinfo` | TypeScript incremental cache update | — | Build artifact | **`REVIEW`** (consider gitignore) |

*(No files were committed, reverted, deleted, or modified during this review.)*

---

## 5. User Journey Assessment
- **Daily Workflow:** Broken/incomplete — user must jump between Dashboard, Board, and `Pet & Game` (where reminders are hidden). No Today's Agenda, deadlines, recurring tasks, or daily wrap-up.
- **Knowledge Workflow:** Good baseline — create Markdown notes, visualize `.md` files, save decisions, keyword search. Missing: document ingestion pipeline, cross-note/knowledge links, and source citation confidence.
- **AI Workflow:** Incomplete — user can ask questions and receive keyword snippets, but cannot get live Ollama inference (unused helper), source-cited semantic synthesis, or AI action proposals with Approve/Reject buttons.
- **Activity Workflow:** Strong — MCP and manual activities land in WIB timeline with project association and daily/standup summaries. Missing: weekly/monthly rollups and achievement linkage.
- **Agent Workflow:** Partial — MCP agent authenticates via `X-MCP-Token` and creates records/projects, with destructive routes blocked. Missing: multi-agent registry, per-agent permissions, idempotency keys, and human approval queue for proposed changes.

---

## 6. Security, Data Governance & AI Autonomy Policy Audit
- **Confirmed Strengths:** HS256 JWT + scoped `X-MCP-Token`, `owner_id` filtering across endpoints, field allowlists on `PUT`, sanitized `/health` error output, `audit_logs` on mutations, no secret storage in `integrations`, draft-only LinkedIn (`PRD:DEC-004`).
- **Gaps:**
  - `action_proposals` workflow does not exist yet — AI autonomy policy ("propose & wait for approval") is currently enforced only by omitting write/delete tools from MCP, not by a general approval queue.
  - `R0` backup verification covered 9 tables; **6 new tables** (`R4`–`R6`) have not been included in a fresh restore test.
  - Full-stack Docker build (`--profile full`) and VPS TLS deployment are config-validated only (`UNVERIFIED` at runtime).
  - Uncommitted frontend changes (`three`, `@types/three`, `SikiAmbient3D.tsx`, `SikiMascot.tsx`, `globals.css`, `layout.tsx`) exist in the working tree.

---

## 7. Audit Limitations
- Read-only mode: no runtime container rebuild, no live Ollama inference benchmark (Ollama offline on `127.0.0.1:11434`), and no interactive browser E2E click-through executed during E0.
- Environment secrets (`.env`) were intentionally not read or printed.
