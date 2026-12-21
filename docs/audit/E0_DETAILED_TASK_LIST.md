# SIKI 2.0 — Detailed E-Stage Task List (`E1`–`E7`)

**Date:** 2026-12-21  
**Status:** `READY FOR OWNER REVIEW` *(Planning artifact only — do not execute until owner approves the target stage)*

> Every stage requires: Acceptance Criteria verification, Tests, Docs sync, Execution Report, and explicit Owner Approval Gate (`APPROVE` / `REVISE` / `BLOCK`).

## E1 — Smart Daily Secretary (`P0`)
- **Dependencies:** `E0` approved.
- [ ] `E1.1` Reconcile stale docs (`A6_DETAILED_TASK_LIST.md`, `A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md` R6–R7, `PROJECT_STATUS.md`).
- [ ] `E1.2` Run fresh timestamped backup + isolated `siki_restore_test` covering all **15 live tables** (`RISK-05`).
- [ ] `E1.3` Add Alembic migration `0005_e1_daily_secretary` (`tasks`, `calendar_events` with `owner_id`, FKs, indexes).
- [ ] `E1.4` Implement `/api/v1/tasks`, `/api/v1/calendar`, `GET /api/v1/daily/briefing`, and `GET /api/v1/daily/weekly-review` with `owner_id` scoping & `audit_logs`.
- [ ] `E1.5` Split `frontend/src/app/page.tsx` (1,180 lines) into `TodayView.tsx`, `TasksView.tsx`, and grouped 5-domain sidebar (elevating `user_reminders` out of `PetGameView.tsx`).
- [ ] `E1.6` Add `.github/workflows/ci.yml` running `pytest`, `npx tsc --noEmit`, `next build`, and `docker compose --profile full config --quiet`.
- [ ] `E1.7` Run isolated Docker Compose `--profile full` smoke test (`RISK-06`).
- **Tests:** Auth/isolation `pytest` for tasks & calendar, `tsc --noEmit`, `next build`, restore row-count check.

## E6A — Human-in-the-Loop Foundation (`P0`)
- **Dependencies:** `E1` approved (or authorized parallel start).
- [ ] `E6A.1` Add Alembic migration `0006_e6a_approval_foundation` (`action_proposals` table with `status`, `expires_at`, `reviewed_at`, `reason`; optional `idempotency_key` unique index per `owner_id` on `records`).
- [ ] `E6A.2` Implement `GET /api/v1/proposals`, `POST /api/v1/proposals`, `POST /api/v1/proposals/{id}/approve`, `POST /api/v1/proposals/{id}/reject`, and expiration handler.
- [ ] `E6A.3` Enforce policy guard ensuring agent tokens cannot bypass `action_proposals` for sensitive mutations.
- [ ] `E6A.4` Enforce `idempotency_key` deduplication on `POST /api/v1/records` and MCP `siki_create_record`.
- [ ] `E6A.5` Build minimal `ApprovalQueue` component showing pending proposals with Approve/Reject confirmation.
- **Tests:** Bypass-attempt `403` test, duplicate `idempotency_key` test, expiry test, `audit_logs` assertion.

## E5 — Live AI Assistant & RAG Integration (`P0`)
- **Dependencies:** `E6A` approved.
- [ ] `E5.1` Implement `embed_text()` in `backend/app/ai_client.py` and upsert/cosine query helpers for `record_embeddings` in `backend/app/rag.py`.
- [ ] `E5.2` Wire `generate_chat_reply()` into `POST /api/v1/chat` with hybrid retrieval (`pgvector` + keyword fallback), latency/mode telemetry, and structured `{ reply, mode, sources, proposals }`.
- [ ] `E5.3` Route AI-suggested task/note creation exclusively to `E6A` `action_proposals`.
- [ ] `E5.4` Add small local golden Q&A evaluation dataset + script under `backend/tests/eval_rag.py`.
- [ ] `E5.5` Add AI drawer UI displaying source citation pills, online/fallback badge, and proposal approval links.
- **Tests:** Online mock + offline fallback `pytest`, citation presence check, eval script baseline report.

## E2 — Smart Capture & Universal Inbox (`P1`)
- **Dependencies:** `E1`, `E6A`.
- [ ] `E2.1` Add `inbox_items` table (`capture_type`, `raw_content`, `source_url`, `content_hash`, `suggested_project_id`, `suggested_category`, `status`).
- [ ] `E2.2` Implement `/api/v1/inbox` CRUD + `POST /api/v1/inbox/{id}/promote` (approval-gated conversion to `tasks` or `records`).
- [ ] `E2.3` Build Quick Capture modal + `InboxView.tsx` triage UI with duplicate warning.
- **Tests:** Duplicate `content_hash` warning, owner isolation, promote flow `pytest` + `tsc --noEmit`.

## E3 — Activity Timeline & Memory Rollups (`P1`)
- **Dependencies:** `E1`.
- [ ] `E3.1` Add `work_sessions` table linked to `projects`/`tasks`.
- [ ] `E3.2` Implement `/api/v1/sessions` and `GET /api/v1/memory/summary?period=weekly|monthly`.
- [ ] `E3.3` Upgrade Workspace timeline with weekly/monthly rollup views and project history filters.
- **Tests:** Date-range rollup accuracy `pytest` + `tsc --noEmit`.

## E4 — Connected Knowledge System (`P1`)
- **Dependencies:** `E5` (reuses `E5`'s retrieval service — zero duplication).
- [ ] `E4.1` Add `knowledge_links` table (`source_type`, `source_id`, `target_type`, `target_id`, `relation_type`).
- [ ] `E4.2` Implement `/api/v1/knowledge/links` CRUD and project-to-knowledge query.
- [ ] `E4.3` Add Related Items panel & lightweight link graph in `MarkdownView.tsx` / Knowledge view.
- **Tests:** Cross-user link prevention `403`/`404`, bi-directional retrieval `pytest`.

## E6B — Agent Hub & Multi-Agent Integration (`P1`)
- **Dependencies:** `E6A`.
- [ ] `E6B.1` Add `agents` table (`name`, `token_hash`, `scopes`, `active`, `last_seen_at`).
- [ ] `E6B.2` Support per-agent token authentication in `backend/app/auth.py` while keeping `SIKI_MCP_TOKEN` migration-safe.
- [ ] `E6B.3` Build `AgentHubView.tsx` (agent registry, scopes, health/last-seen, activity logs, integrated `E6A` approval queue).
- **Tests:** Multi-agent scope enforcement, revoked token `401`, audit attribution.

## E7 — Career Intelligence & Professional Growth (`P2`)
- **Dependencies:** `E3`, `E4`.
- [ ] `E7.1` Add `achievements` & `skills` tables with `evidence_record_ids`.
- [ ] `E7.2` Implement `/api/v1/achievements`, `/api/v1/skills`, and `GET /api/v1/insights/monthly`.
- [ ] `E7.3` Build `GrowthView.tsx` + evidence picker in `LinkedInView.tsx` (strictly draft-only).
- [ ] `E7.4` Populate `docs/portfolio/*` case studies from verified runtime/test evidence only.
- **Tests:** Evidence reference validation `pytest`, `tsc --noEmit`, manual draft review.
