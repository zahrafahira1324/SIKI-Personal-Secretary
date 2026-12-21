# A1 — Documentation Reconciliation

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Reconciliation (Existing docs were NOT overwritten)

## Findings Table

| Finding ID | Description | Evidence | File Path / Config | Status | Potential Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A1-DOC-01 | `DEC-001`..`DEC-007` numbering and meanings conflict between `SIKI_PRD.md` and `docs/DECISION_LOG.md` | `SIKI_PRD.md` defines `DEC-001` (hybrid capture) through `DEC-007` (UI identity); `docs/DECISION_LOG.md` defines only `DEC-001` (build sequence), `DEC-002` (defer git init), `DEC-003` (dedicated DB) | `SIKI_PRD.md`, `docs/DECISION_LOG.md` | Verified | **High** — decision references (`DEC-001`, `DEC-002`, etc.) are ambiguous across documents |
| A1-DOC-02 | `README.md` is severely outdated | States `Phase 2.1 (Backend API Foundation): Implemented — Pending Owner Approval`; omits Frontend (`3001`), MCP Server, `Visualizer`, `Board`, `Itinerary`, and `Pet & Game` | `README.md` | Verified | Medium — misleading onboarding instructions |
| A1-DOC-03 | `docs/PROJECT_STATUS.md` contains contradictory header vs body sections | Header says `Phase 9.1 APPROVED & COMPLETED (2026-12-18)`, while `## Completed Work` and `## Pending Work` still describe Phase 0.1 (`No .git directory found`, `Owner to populate MASTER_SPECIFICATION.md`) | `docs/PROJECT_STATUS.md` | Verified | Medium — status report is internally inconsistent |
| A1-DOC-04 | `docs/DATABASE_DESIGN.md` lists 7 tables; actual DB has 9 tables with extra columns | DB has `users` and `itineraries` tables, plus `projects.owner_id`, `projects.context_links`, and `itineraries.category` not yet documented in `DATABASE_DESIGN.md` | `docs/DATABASE_DESIGN.md`, `db/init/001_schema.sql` | Verified | Medium — ERD no longer matches live PostgreSQL schema |
| A1-DOC-05 | UI color identity drifted from documented rose-pink to pink + sky-blue gradient | `SIKI_PRD.md` (`DEC-007`) and `docs/FRONTEND_UI.md` specify rose-pink; `AuthGate.tsx` and `page.tsx` use pink + sky-blue gradients | `SIKI_PRD.md`, `docs/FRONTEND_UI.md`, `frontend/src/` | Verified | Low — reflects iterative owner preference updates not synced back to PRD |
| A1-DOC-06 | `docs/CHANGELOG.md` is well-maintained up to `v9.7.3`, whereas `docs/DEPLOYMENT.md` and `docs/MCP_SERVER.md` lag minor additions | `CHANGELOG.md` covers `v9.7.3`, while `MCP_SERVER.md` does not note category validation & `DEPLOYMENT.md` does not mention `itineraries`/`users` tables or `backups/` creation | `docs/CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/MCP_SERVER.md` | Verified | Low — minor doc lag |
| A1-DOC-07 | `SIKI_TASK_LIST.md` checkboxes have not been updated to reflect completed Phase 0–9 work | `SIKI_TASK_LIST.md` still shows `[ ]` across Phase 0.3+ tasks despite implemented code | `SIKI_TASK_LIST.md` | Verified | Low — task tracking lags actual repository state |
| A1-DOC-08 | `docs/MASTER_SPECIFICATION.md` acts as a pointer rather than consolidated spec | Links to `SIKI_PRD.md`, `SIKI_TASK_LIST.md`, and `docs/REQUIREMENTS.md` | `docs/MASTER_SPECIFICATION.md` | Verified | Low — acceptable if kept synchronized |
| A1-DOC-09 | `Pet & Game` and `Travel Itinerary` features are outside original `SIKI_PRD.md` v0.1.0 scope | Added per direct owner requests (`v9.6.0`–`v9.7.3`), not yet recorded as change requests in `SIKI_PRD.md` / `DECISION_LOG.md` | `SIKI_PRD.md`, `docs/DECISION_LOG.md` | Verified | Low — product scope evolved organically |
