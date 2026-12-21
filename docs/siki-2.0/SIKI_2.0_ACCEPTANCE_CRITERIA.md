# SIKI 2.0 — Stage Acceptance Criteria

| Stage | Mandatory Acceptance Criteria (Must Pass Before Owner Review) |
|---|---|
| **E0.2** | `docs/audit/SIKI_2.0_DOCUMENTATION_GAP_ANALYSIS.md` and 5 files in `docs/siki-2.0/` created; zero code/DB/Docker/dependency/git changes; `R0`–`R7` preserved. |
| **E1** | `tasks` & `calendar_events` CRUD with `owner_id` isolation; `page.tsx` modularized; grouped 5-domain sidebar; reminders elevated; GitHub Actions CI passes; 15/15 tables restore cleanly on `siki_restore_test`; Docker Compose `--profile full` smoke test passes. |
| **E6A** | `action_proposals` create/approve/reject/expire work; agent bypass attempt returns `403`; duplicate `idempotency_key` deduplicated; every transition logged in `audit_logs`. |
| **E5** | `generate_chat_reply()` called inside `POST /api/v1/chat`; `record_embeddings` read/write works when Ollama is online; automatic keyword fallback when offline; source citations returned; eval script runs locally; proposals route to `E6A`. |
| **E2** | Quick capture stores `inbox_items` with `content_hash` duplicate check; promote converts to `tasks`/`records` only after user confirmation. |
| **E3** | `work_sessions` + weekly/monthly summary endpoints return accurate date-filtered rollups with zero fabricated entries. |
| **E4** | `knowledge_links` CRUD works bi-directionally with `owner_id` enforcement; related items render in `MarkdownView.tsx` reusing `E5` retrieval. |
| **E6B** | Per-agent hashed tokens & scopes enforced; revoked agent returns `401`; activity & health visible in `AgentHubView.tsx`. |
| **E7** | Every achievement & LinkedIn draft cites verifiable `record_id`s; strictly draft-only; zero fabricated metrics in `docs/portfolio/*`. |
