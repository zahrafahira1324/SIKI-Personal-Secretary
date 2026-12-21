# SIKI E0 — Technical Debt & Risk Register (Revised)

**Date:** 2026-12-21  
**Mode:** Read-Only Audit

| Risk ID | Severity | Likelihood | Affected Component | Description | Linked Stage / Task | Mitigation Recommendation |
|---|---|---|---|---|---|---|
| **RISK-01** | **High** | High | `main.py`, `ai_client.py`, `0004_r6_record_embeddings.py` | R6 embeddings table & `generate_chat_reply()` exist (`FOUNDATION ONLY`), not wired into runtime chat/search. | `E5.1`–`E5.2` | Wire live Ollama + `pgvector` retrieval with graceful keyword fallback. |
| **RISK-02** | **High** | Medium | `main.py`, `mcp_server/server.py` | No `action_proposals` lifecycle exists to enforce human-in-the-loop approval across AI/agent actions. | `E6A.1`–`E6A.5` | Build `action_proposals` approval queue & bypass guard before AI writes. |
| **RISK-03** | **High** | Medium | `mcp_server/server.py`, `auth.py` | Single shared `SIKI_MCP_TOKEN` prevents per-agent attribution and granular scopes. | `E6B.1`–`E6B.3` | Add `agents` table with hashed per-agent tokens and scoped permissions. |
| **RISK-04** | **Medium** | High | `frontend/src/app/page.tsx` | Monolithic **1,180-line** file + flat 12-item sidebar increases regression risk. | `E1.5` | Split into `TodayView`, `TasksView`, modular views & grouped sidebar. |
| **RISK-05** | **Medium** | High | `docs/` | Documentation drift (`A6_DETAILED_TASK_LIST.md`, `A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md` missing `R6`–`R7`, stale `PROJECT_STATUS.md` `Pending Work`). | `E1.1` | Reconcile all status docs in a dedicated cleanup step. |
| **RISK-06** | **Medium** | Medium | `scripts/restore_db.ps1` | `R0` restore check covered 9 tables; 6 tables (`R4`–`R6`) are unverified in restore. | `E1.2` | Run fresh backup + isolated 15-table `siki_restore_test`. |
| **RISK-07** | **Medium** | High | `.github/workflows/` | Automated CI pipeline (`pytest`, `tsc --noEmit`, `next build`) does not exist. | `E1.6` | Add minimal GitHub Actions CI workflow. |
| **RISK-08** | **Medium** | Medium | `docker-compose.yml` (`full` profile) | Full-stack container build/runtime is `UNVERIFIED` (syntax check only). | `E1.7` | Run isolated compose `--profile full` smoke test. |
| **RISK-09** | **Low** | High | `git` working tree | Uncommitted frontend visual changes (`SikiAmbient3D.tsx`, `three`, `SikiMascot.tsx`, `globals.css`, `layout.tsx`). | Owner Decision | Review (`KEEP`/`REVIEW`/`REVERT`) before starting `E1`. |
| **RISK-10** | **Low** | Medium | `backend/app/main.py` | No `idempotency_key` on `POST /api/v1/records` (duplicate write risk on MCP retries). | `E6A.4` | Add optional `idempotency_key` unique index per `owner_id`. |
