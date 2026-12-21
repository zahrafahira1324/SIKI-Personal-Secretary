# SIKI Project Status

## Current Phase & Subphase
- **Baseline:** Phase 0–9 (`v0.1.0` → `v9.7.3`) — Operational
- **Post-Audit Phase R0 (Backup & Safety Net):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R1 (Dependency Stabilization & Decision Log Reconciliation):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R2 (Security, Auth & Data Ownership Hardening):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R3 (Database Migration Strategy — Alembic):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R4 (Core Engineering & Daily Work Completion):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R5 (Automation & Integration Registry):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R6 (Optional Local AI / Semantic RAG):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R7 (Full Docker Compose & VPS Readiness):** **APPROVED** (2026-12-21)
- **SIKI 2.0 Enhancement Phase E0 (Product Audit & Roadmap Alignment — Revised):** **READY FOR OWNER REVIEW** (2026-12-21)
- **SIKI 2.0 Subphase E0.2 (Documentation & Governance Initialization):** **APPROVED** (2026-12-21)
- **SIKI 2.0 Subphase E0.3 (Git Baseline Review):** **READY FOR OWNER REVIEW** (2026-12-21)

## Completed Post-Audit Phases
- **A0–A6 Audits & Revised Roadmap:** Completed read-only audits (`docs/audit/A0_*` through `A6_*`), revised roadmap approved directionally by owner.
- **R0 — Backup & Safety Net (APPROVED 2026-12-21):**
  - Created `scripts/backup_db.ps1` (timestamped, non-overwriting `pg_dump -Fc` to gitignored `backups/`).
  - Created `scripts/restore_db.ps1` (strictly isolated restore to `siki_restore_test`).
  - Verified dual backups and 9/9 table row-count match (`docs/audit/R0_RESTORE_VERIFICATION.md`).
- **R1 — Dependency Stabilization & Decision Log Reconciliation (READY FOR OWNER REVIEW):**
  - Verified `pip check`, `pytest` (9/9 passed), and MCP server import before pinning.
  - Updated `backend/requirements.txt`, created `backend/requirements-dev.txt`, and capped `mcp_server/requirements.txt` (`mcp>=2.0.0,<3.0.0`).
  - Reconciled `DEC-001`–`DEC-007` between `docs/DECISION_LOG.md` and `SIKI_PRD.md` without arbitrarily renaming existing IDs.
  - Synced `README.md`, `docs/PROJECT_STATUS.md`, `docs/DATABASE_DESIGN.md`, `docs/audit/A6_DETAILED_TASK_LIST.md`, and `docs/CHANGELOG.md`.

## Pending Work
- Owner review & decision (`APPROVE` / `REVISE` / `BLOCK`) for **Phase R1**.
- **Phase R2:** JWT auth, `SIKI_MCP_TOKEN`, `itineraries.owner_id`, legacy `projects.owner_id` verification & backfill, field allowlists, and `/health` error sanitization.
- **Phase R3–R7:** Per `docs/audit/A6_CONSOLIDATED_DEVELOPMENT_ROADMAP.md`.

## Known Blockers & Risks
- **R2 Gate:** No production/multi-user exposure until `R2` (`SEC-01`–`SEC-05`) is completed and approved.
- **Ollama / Semantic RAG:** Intentionally deferred to `R6` with separate explicit owner approval.
