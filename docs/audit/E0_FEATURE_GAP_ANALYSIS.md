# SIKI E0 — Feature Gap Analysis (Revised Order: `E1 → E6A → E5 → E2 → E3 → E4 → E6B → E7`)

**Date:** 2026-12-21  
**Baseline:** `R0`–`R7` (15 tables, 46 API routes, 10 MCP tools, 11 tracked/untracked frontend components)

| Order | Stage | Domain | Existing Implementation (Reuse) | Current Status | Key Gap | Priority |
|---|---|---|---|---|---|---|
| 1 | **E1** | Smart Daily Secretary | `user_reminders`, `Board`, `daily_summaries`, `standup` | `PARTIALLY IMPLEMENTED` | No `tasks`/`calendar_events`, no unified Today dashboard, `page.tsx` bloated (1,180 lines), no CI, 15-table restore pending | **P0** |
| 2 | **E6A** | Human-in-the-Loop Foundation | `audit_logs`, MCP destructive-route block, draft-only LinkedIn | `PLANNED` | No `action_proposals` lifecycle, expiration, policy guard, or `idempotency_key` | **P0** |
| 3 | **E5** | Live AI Assistant & RAG Integration | `ai_client.py` (unused helper), `record_embeddings` (`0004`), `rag.py` | `FOUNDATION ONLY` (RAG) / `PARTIALLY IMPLEMENTED` (Chat) | Wire `generate_chat_reply()`, embedding read/write, citations, fallback, eval dataset, `E6A` proposals | **P0** |
| 4 | **E2** | Smart Capture & Universal Inbox | `MdVisualizer.tsx`, `POST /api/v1/records` | `PLANNED` | No `inbox_items`, duplicate hash check, or approval-gated promote | **P1** |
| 5 | **E3** | Activity Timeline & Memory Rollups | `records` (WIB timeline), `decisions`, `issues` | `PARTIALLY IMPLEMENTED` | No `work_sessions` or weekly/monthly rollups | **P1** |
| 6 | **E4** | Connected Knowledge System | `MarkdownView.tsx`, `E5` retrieval service | `PLANNED` | No `knowledge_links`, related-items panel, or project-to-knowledge graph | **P1** |
| 7 | **E6B** | Agent Hub & Multi-Agent Integration | `mcp_server/server.py`, `RegistryView.tsx`, `E6A` | `PARTIALLY IMPLEMENTED` | Single shared `SIKI_MCP_TOKEN`; no `agents` registry, per-agent scopes, or health view | **P1** |
| 8 | **E7** | Career Intelligence & Professional Growth | `LinkedInView.tsx`, `linkedin.py` | `PARTIALLY IMPLEMENTED` | No `achievements`/`skills` tables, evidence linkage, or `docs/portfolio/*` case studies | **P2** |
