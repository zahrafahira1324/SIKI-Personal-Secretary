# SIKI Decision Log

> **Reconciliation Note (Phase R1, 2026-12-21):**  
> Both `docs/DECISION_LOG.md` (Phase 0.1–0.2 log) and `SIKI_PRD.md` (`Section 0.2`) previously assigned overlapping IDs `DEC-001` and `DEC-002`. Per Phase R1 governance rules, **existing IDs are NOT arbitrarily deleted or overwritten**; both lineages are explicitly preserved and cross-referenced below with clear status.

## 1. Original Repository Decision Log (`docs/DECISION_LOG.md`)

| ID | Date | Decision | Meaning & Rationale | Approval Status |
| :--- | :--- | :--- | :--- | :--- |
| `DEC-001` *(Log)* | 2026-12-02 | Adopt mandatory development sequence: `Database → Backend → Core UI → MCP → Knowledge Processing → LinkedIn → RAG → Testing → Deployment` | Establishes the fixed build order so foundational data and API layers are stable before UI, integrations, and AI/RAG capabilities. Cross-ref: `SIKI_PRD.md` **`DEC-006`**. | Approved (Owner — Phase 0.1) |
| `DEC-002` *(Log)* | 2026-12-02 | Defer `git init`, `git commit`, and `git push` during Phase 0.1 | Kept the workspace uncommitted during initial bootstrap. **Superseded** once owner explicitly authorized GitHub push on 2026-12-09. | **Superseded** (Completed & Pushed 2026-12-09) |
| `DEC-003` | 2026-12-03 | Use a dedicated, isolated PostgreSQL Docker instance for SIKI | SIKI must use its own dedicated PostgreSQL Docker container (`siki-postgres`), database (`siki_db`), persistent volume (`siki_pgdata`), credentials, and independent backup/recovery strategy (`R0`). Aligned with `SIKI_PRD.md` **`DEC-003`**. | Approved (Owner — Phase 0.2, Implemented Phase 1.1) |

## 2. Product Requirements Decisions (`SIKI_PRD.md` §0.2)

| PRD ID | Topic | Summary | Cross-Reference / Status |
| :--- | :--- | :--- | :--- |
| `PRD:DEC-001` | Hybrid Activity Capture | MCP captures key activities & daily summaries; manual input remains available. | Approved (Active) |
| `PRD:DEC-002` | MCP Trusted Create | Trusted `create` for routine structured records; sensitive updates & deletions require explicit owner approval. | Approved (Active) |
| `PRD:DEC-003` | Dedicated PostgreSQL | Isolated PostgreSQL Docker container, DB, volume, credentials, and backups. | Identical to Log `DEC-003` — **Approved (Active)** |
| `PRD:DEC-004` | LinkedIn Draft-Only | Generate drafts for manual review; never auto-publish. | Approved (Active) |
| `PRD:DEC-005` | Subphase Approval Gates | Incremental execution with execution report & owner review (`Approve` / `Revise` / `Block`). | Approved (Active) |
| `PRD:DEC-006` | Product Build Sequence | `Database → Backend → Core UI → MCP → Knowledge Processing → LinkedIn → RAG → Testing → Deployment`. | Same decision as Log `DEC-001` — **Approved (Active)** |
| `PRD:DEC-007` | UI Identity & Theme | Originally rose-pink; hybrid workspace, light/dark, collapsible sidebar, responsive. | **Revised (Owner, 2026-12-18):** Updated to **Pink + Sky-Blue** gradient & Dola AI / Antigravity-inspired UX (owner requested in chat). |

## 3. Post-Audit & Feature Expansion Decisions

| ID | Date | Decision | Rationale | Status |
| :--- | :--- | :--- | :--- | :--- |
| `DEC-R0` | 2026-12-21 | Non-overwriting timestamped backups & strictly isolated restore tests (`siki_restore_test`) | Protects primary `siki_db` from accidental overwrite during verification. | **Approved (Owner — R0)** |
| `DEC-R6` | 2026-12-21 | Defer Ollama / Semantic RAG until Phase `R6` with separate explicit approval | Avoids premature RAM pressure and keeps local-first zero-cost baseline stable. | **Approved (Owner — Revised Roadmap)** |
