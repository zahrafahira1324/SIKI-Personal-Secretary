# SIKI 2.0 — Master Task List (Active Backlog)

**Date:** 2026-12-21  
**Baseline:** `R0`–`R7` (`APPROVED` — see `docs/audit/R0_TO_R7_FINAL_SUMMARY.md`)  
**Status Key:** `[x]` Done · `[ ]` Planned · `[?]` Needs Owner Review

## E0 — Audit, Revision & Governance
- [x] `E0.0` Read-only audit of `R0`–`R7` (`docs/audit/E0_PRODUCT_AUDIT_REPORT.md`)
- [x] `E0.1` Revised roadmap, 5-tier status, risk register, portfolio matrix (`docs/audit/E0_REVISION_SUMMARY.md`)
- [?] `E0.2` Documentation gap analysis & `docs/siki-2.0/` governance initialization

## E1 — Smart Daily Secretary (`P0`)
- [ ] `E1.1` Sync stale `R5`–`R7` doc drift (`A6_DETAILED_TASK_LIST.md`, `A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`)
- [ ] `E1.2` Run fresh timestamped backup + isolated 15-table `siki_restore_test`
- [ ] `E1.3` Alembic `0005_e1_daily_secretary` (`tasks`, `calendar_events`)
- [ ] `E1.4` API CRUD `/api/v1/tasks`, `/api/v1/calendar`, `GET /api/v1/daily/briefing`, `weekly-review`
- [ ] `E1.5` Split `page.tsx` (1,180 lines) into `TodayView.tsx`, `TasksView.tsx`, grouped 5-domain sidebar (elevate `user_reminders`)
- [ ] `E1.6` Add `.github/workflows/ci.yml` (`pytest`, `tsc --noEmit`, `next build`, `docker compose config`)
- [ ] `E1.7` Run isolated `docker compose --profile full` smoke test

## E6A — Human-in-the-Loop Foundation (`P0`)
- [ ] `E6A.1` Alembic `0006_e6a_approval_foundation` (`action_proposals` + `records.idempotency_key`)
- [ ] `E6A.2` Proposal CRUD + `approve` / `reject` / expiration endpoints + `audit_logs`
- [ ] `E6A.3` Policy guard blocking sensitive agent writes without approved proposal
- [ ] `E6A.4` Enforce `idempotency_key` deduplication on `POST /api/v1/records` & MCP
- [ ] `E6A.5` Build `ApprovalQueue` UI component

## E5 — Live AI Assistant & RAG Integration (`P0`)
- [ ] `E5.1` Implement `embed_text()` + `record_embeddings` upsert/cosine query in `rag.py`
- [ ] `E5.2` Wire `generate_chat_reply()` into `POST /api/v1/chat` with citations & offline fallback
- [ ] `E5.3` Route AI-proposed tasks/notes through `E6A` `action_proposals`
- [ ] `E5.4` Add local golden Q&A evaluation dataset & `backend/tests/eval_rag.py`
- [ ] `E5.5` Build AI drawer with citation pills & mode badge (`ollama`/`keyword_fallback`)

## E2 — Smart Capture & Universal Inbox (`P1`)
- [ ] `E2.1` `inbox_items` table + duplicate `content_hash` check
- [ ] `E2.2` `/api/v1/inbox` CRUD + approval-gated `/promote`
- [ ] `E2.3` Quick Capture modal + `InboxView.tsx`

## E3 — Activity Timeline & Memory Rollups (`P1`)
- [ ] `E3.1` `work_sessions` table
- [ ] `E3.2` `/api/v1/sessions` + `GET /api/v1/memory/summary?period=weekly|monthly`
- [ ] `E3.3` Upgrade Workspace timeline with weekly/monthly rollup views

## E4 — Connected Knowledge System (`P1`)
- [ ] `E4.1` `knowledge_links` table (reusing `E5` retrieval service)
- [ ] `E4.2` `/api/v1/knowledge/links` CRUD
- [ ] `E4.3` Related Items panel & link graph in `MarkdownView.tsx`

## E6B — Agent Hub & Multi-Agent Integration (`P1`)
- [ ] `E6B.1` `agents` table (hashed token, scopes, active, `last_seen_at`)
- [ ] `E6B.2` Per-agent auth in `backend/app/auth.py`
- [ ] `E6B.3` `AgentHubView.tsx` (registry, scopes, health, integrated `E6A` queue)

## E7 — Career Intelligence & Professional Growth (`P2`)
- [ ] `E7.1` `achievements` & `skills` tables with `evidence_record_ids`
- [ ] `E7.2` `/api/v1/achievements`, `/api/v1/skills`, `GET /api/v1/insights/monthly`
- [ ] `E7.3` `GrowthView.tsx` + evidence picker in `LinkedInView.tsx` (draft-only)
- [ ] `E7.4` Populate `docs/portfolio/*` from verified evidence only
