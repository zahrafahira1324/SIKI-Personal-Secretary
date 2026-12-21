# SIKI 2.0 — Enhancement Roadmap (Revised E0)

**Date:** 2026-12-21  
**Status:** `READY FOR OWNER REVIEW` *(Revised in E0 — no implementation started; `R0`–`R7` historical approvals preserved)*  
**AI Autonomy Policy:** *AI may analyze, search, summarize, recommend, and propose actions. AI must wait for explicit owner approval before deleting data, altering important decisions/sensitive records, sending messages, publishing content, or executing external actions.*

---

## Dependency-Safe Stage Sequence
`E0` → **`E1`** (Smart Daily Secretary) → **`E6A`** (Human-in-the-Loop Foundation) → **`E5`** (Live AI Assistant & RAG Integration) → **`E2`** (Smart Capture & Universal Inbox) → **`E3`** (Activity Timeline & Memory Rollups) → **`E4`** (Connected Knowledge System) → **`E6B`** (Agent Hub & Multi-Agent Integration) → **`E7`** (Career Intelligence & Professional Growth)

> **Note on `R6` vs `E5`:** Historical approval of `R6` (`0004_r6_record_embeddings.py`, `ai_client.py`, `/api/v1/ai/status`) is preserved. However, runtime code inspection confirms `R6` is **`FOUNDATION ONLY`** for embeddings and **`PARTIALLY IMPLEMENTED`** for chat (since `generate_chat_reply()` is imported but unused). Live runtime wiring is explicitly owned by **`E5`**.
>
> **Boundary `E4` vs `E5`:** **`E5`** owns live LLM chat, embedding generation/read/write into `record_embeddings`, semantic retrieval used by chat, citations, fallback, and Q&A eval. **`E4`** consumes `E5`'s retrieval service and owns `knowledge_links`, knowledge graph UI, document-to-project context mapping, and cross-record relationship navigation.
>
> **Boundary `E6A` vs `E6B`:** **`E6A`** owns the core safety/approval foundation (`action_proposals` lifecycle, expiration, audit trail, idempotency, ownership checks). **`E6B`** builds the multi-agent platform on top of `E6A` (`agents` registry, per-agent token auth, MCP tool management, health/status, multi-agent context sharing).

---

### E0 — Product Audit & Roadmap Alignment (`READY FOR OWNER REVIEW`)
- Finalize read-only audit, 5-tier feature status classification, risk register, git visual review, portfolio competency matrix, navigation proposal, and detailed task list.

### E1 — Smart Daily Secretary (`P0`, Independent of `E6A`)
- **Objective:** Deliver daily command center (`Today`, tasks, deadlines, recurrence, calendar, reminders, daily overview) without requiring AI action execution.
- **Scope:** `tasks` & `calendar_events` tables, CRUD APIs, `GET /api/v1/daily/briefing`, `TodayView.tsx`, `TasksView.tsx`, split bloated `page.tsx` (1,180 lines), grouped 5-domain sidebar, elevate `user_reminders` out of `PetGameView.tsx`, GitHub Actions CI baseline (`pytest`, `tsc --noEmit`, `next build`), 15-table isolated restore verification.
- **Out of Scope:** AI proposal execution, semantic RAG, multi-agent auth.
- **Acceptance Criteria:** Tasks/calendar/reminders work end-to-end with `owner_id` isolation; CI workflow passes; 15/15 tables restore cleanly on `siki_restore_test`.

### E6A — Human-in-the-Loop Foundation (`P0`, Unblocks `E5`, `E2`, `E6B`)
- **Objective:** Enforce approval-gated AI/agent actions before enabling live AI proposals.
- **Scope:** `action_proposals` table (create, approve, reject, expire, payload snapshot, reviewer, timestamps), `idempotency_key` unique index on `records` per `owner_id`, audit trail on every transition, permission policy validator preventing bypass.
- **Out of Scope:** Multi-agent registry UI, per-agent token rotation (`E6B`).
- **Acceptance Criteria:** No sensitive mutation can be triggered by an agent without an approved `action_proposals` row; duplicate writes with the same `idempotency_key` are safely rejected/deduplicated; every approve/reject writes to `audit_logs`.

### E5 — Live AI Assistant & RAG Integration (`P0`, Depends on `E6A`)
- **Objective:** Wire real Ollama inference and `pgvector` semantic retrieval into runtime chat with citations, fallback, and `E6A` proposals.
- **Scope:** Call `generate_chat_reply()` in `POST /api/v1/chat`, implement embedding upsert/query on `record_embeddings`, hybrid keyword + cosine retrieval, source citation array, graceful offline fallback, golden Q&A evaluation dataset (`recall@k`/citation check), route proposed tasks/notes through `E6A` `action_proposals`.
- **Out of Scope:** Knowledge graph UI & `knowledge_links` (`E4`).
- **Acceptance Criteria:** `POST /api/v1/chat` uses Ollama when online and keyword fallback when offline; replies cite verified record IDs; proposed actions create `pending` rows in `action_proposals`.

### E2 — Smart Capture & Universal Inbox (`P1`, Depends on `E1`, `E6A`)
- **Objective:** Frictionless manual + MCP quick capture into `inbox_items` with classification, destination suggestion, duplicate check (`content_hash`), and approval-gated promotion to tasks/records.
- **Out of Scope:** Full multi-format OCR/PDF pipeline (future subphase).
- **Acceptance Criteria:** Items capture cleanly, warn on duplicate `content_hash`, and promote only after user confirmation.

### E3 — Activity Timeline & Memory Rollups (`P1`, Depends on `E1`)
- **Objective:** Transform raw WIB activity records into searchable long-term personal memory (`work_sessions`, daily/weekly rollups, project activity history).
- **Acceptance Criteria:** Users filter historical work by week/month/project without fabricated summaries.

### E4 — Connected Knowledge System (`P1`, Depends on `E5`)
- **Objective:** Build explicit `knowledge_links`, knowledge graph/related-items panel, document context, and project-to-knowledge relationships consuming `E5`'s retrieval service.
- **Acceptance Criteria:** Linking two entities persists bi-directionally with `owner_id` checks; related items surface inside `MarkdownView.tsx`.

### E6B — Agent Hub & Multi-Agent Integration (`P1`, Depends on `E6A`)
- **Objective:** Add `agents` registry, hashed per-agent tokens, scoped permissions, MCP tool management, agent activity/health views, and multi-agent context sharing layered on `E6A`.
- **Acceptance Criteria:** Two distinct agents authenticate with separate tokens/scopes; revoked agent receives `401`; all agent actions appear in `audit_logs`.

### E7 — Career Intelligence & Professional Growth (`P2`, Depends on `E3`, `E4`)
- **Objective:** Add `achievements`, `skills`, evidence repository, contribution tracking, draft-only LinkedIn generator grounded in verified records, and portfolio documentation generation (`docs/portfolio/*`).
- **Acceptance Criteria:** Zero fabricated metrics/impacts; every LinkedIn draft and achievement links to verifiable `record_id`s.
