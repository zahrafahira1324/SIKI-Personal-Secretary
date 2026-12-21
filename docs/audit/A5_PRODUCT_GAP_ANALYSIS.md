# A5 — Product Gap Analysis

> **Audit Date:** 2026-12-21  
> **Principle:** SIKI provides **context, coordination, knowledge, and visibility** around external tools (GitHub, n8n, Business Central, Strata) without duplicating them.

| # | Product Domain | Already Exists | Incomplete | Missing | Why It Matters | Target Tier |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Personal Dashboard** | Greeting, live health, mascot chat, quick chips, recent WIB activity | No pinned projects or active focus summary | Daily focus/metrics widget | Fast morning orientation | **MVP (P1)** |
| 2 | **Tasks & Daily Planning** | Pet reminders (`localStorage`) + `pending` records | Reminders not stored in DB; no due dates/priority | Dedicated DB-backed task list with due date & status | Reliable daily execution | **MVP (P1)** |
| 3 | **Projects & Activity Tracking** | `projects` CRUD, `context_links`, WIB timeline, Table/Board | No project status transitions or owner-only auth scoping | Project archive & milestone summary | Single index across work repos | **MVP (P1)** |
| 4 | **Notes & Quick Capture** | Workspace form, Markdown render, Edit/Delete | No autosave debounce or drafts | Fast floating capture / shortcut | Reduces friction during work | **MVP (P1)** |
| 5 | **Knowledge Management** | Daily summaries, standup report, `MdVisualizer` | No weekly summary or `.md` export | Tags/categories linking & semantic search | Preserves long-term context | **P2** |
| 6 | **Technical Documentation** | `MarkdownView` (tables, flowcharts, code blocks, checklists) | No side-by-side editor/preview | Mermaid rendering & version history | Faster onboarding & debugging | **P2** |
| 7 | **Automation Registry** | Stored informally inside `records` & `context_links` | Not structured | Structured registry (workflow ID, trigger, status, link to n8n) | Prevents lost n8n workflow IDs | **P2** |
| 8 | **API & Integration Catalog** | Mentioned in `docs/BACKEND_API.md` & notes | Not queryable in UI | Structured catalog (service, base URL, owner, env var name only) | Clarity across connected services | **P2** |
| 9 | **IT Troubleshooting & Issues** | `Issues` filtered view & `Board` column | Dedicated `issues` table (`severity`, `root_cause`, `resolution`) unused | Structured root-cause & resolution workflow | Speeds up repeat bug fixes | **P1–P2** |
| 10 | **AI Assistant** | Personality mascot chatbot with keyword snippets | Deterministic only (no LLM) | Optional local Ollama RAG over `pgvector` | Deeper cross-project synthesis | **P2–P3** |
| 11 | **AI Agent with Approval** | MCP trusted `create` (`DEC-002`), no `delete` tool | No approval queue for sensitive updates/deletes | Pending-approval inbox + `audit_logs` UI | Safe human-in-the-loop automation | **P2** |
| 12 | **Prompt & Model Management** | None | None | Prompt templates & optional Ollama model selector | Reproducible AI workflows | **P3** |
| 13 | **Work Impact & Achievement** | `daily_summaries`, `standup`, LinkedIn drafts | No weekly/monthly impact rollup | Achievement/KPI-ready export | Useful for reviews & portfolio | **P2** |
| 14 | **Team Collaboration** | Multi-user DB foundation (`users`, `projects.owner_id`) | Broken auth/isolation (`SEC-01`–`SEC-03`) | Shared workspaces, RBAC, read-only links | Safe collaboration when ready | **P3** |
| 15 | **Global Search & Navigation** | `Ctrl+K` Command Palette + Dashboard chat search | Palette does not search record titles directly | Unified search across projects, records, issues, itineraries | Instant recall anywhere | **P1** |
