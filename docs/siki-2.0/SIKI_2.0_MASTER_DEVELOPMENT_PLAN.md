# SIKI 2.0 — Master Development Plan & Governance Rules

**Date:** 2026-12-21  
**Baseline:** `R0`–`R7` (`main` @ `0d9aad8`, historically `APPROVED`)  
**Product Direction:** All-in-One Personal Secretary  
**Core AI Principle:** **Suggest → User Approval → Execute**

---

## 1. Stage Sequence
`E0` (Audit & Alignment) → `E0.2` (Docs & Governance) → **`E1`** (Smart Daily Secretary) → **`E6A`** (Human-in-the-Loop Foundation) → **`E5`** (Live AI Assistant & RAG Integration) → **`E2`** (Smart Capture & Universal Inbox) → **`E3`** (Activity Timeline & Memory Rollups) → **`E4`** (Connected Knowledge System) → **`E6B`** (Agent Hub & Multi-Agent Integration) → **`E7`** (Career Intelligence & Professional Growth)

## 2. Governance Rules (Mandatory for All SIKI 2.0 Stages)
1. **Feature Request & Backlog Prioritization:** Every feature must map to one of the 4 pillars (Personal Secretary, Personal Memory, AI Intelligence, Agent Collaboration), carry priority `P0`–`P3`, and live in `SIKI_2.0_MASTER_TASK_LIST.md`.
2. **Change Request & ADR:** Scope or architecture changes require a decision entry in `docs/DECISION_LOG.md` (preserving existing IDs) before implementation.
3. **Database Migration Governance:** All schema changes use Alembic revisions tested `upgrade → downgrade → upgrade` on an isolated DB (`siki_alembic_test`) with a fresh timestamped `R0` backup before applying to `siki_db`.
4. **Security & AI Autonomy Review:** Every new write endpoint enforces JWT/`owner_id` isolation, field allowlists, and `audit_logs`. AI/agent proposals that mutate sensitive data must route through `E6A` `action_proposals`.
5. **Testing & Acceptance:** No stage moves to `READY FOR OWNER REVIEW` without running relevant backend (`pytest`), frontend (`tsc --noEmit`, `next build`), and security/isolation checks.
6. **Subphase Reporting & Owner Gate:** Every stage outputs an execution report and stops at `READY FOR OWNER REVIEW`. Only explicit owner **`APPROVE`** unlocks the next stage.
## 3. Documentation Source-of-Truth Policy
- **Single Authoritative Active Backlog:** `docs/siki-2.0/SIKI_2.0_MASTER_TASK_LIST.md` (governs all `E0`–`E7` work).
- **High-Level Phase Status:** `docs/PROJECT_STATUS.md`.
- **Historical / Lineage Only (Read-Only):** `SIKI_TASK_LIST.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/audit/A6_DETAILED_TASK_LIST.md`, `docs/audit/E0_DETAILED_TASK_LIST.md` (preserved for audit trail; never used as competing active backlogs).

## 4. R0–R7 Integration & Verification Baseline
| Phase | Scope | Implemented | Tested | End-to-End Verified |
|---|---|---|---|---|
| `R0` | Backup & isolated restore (`siki_restore_test`) | Yes | Yes (9/9 tables) | Yes (15-table re-verify queued in `E1.2`) |
| `R1` | Dependencies & `DEC-001`–`DEC-007` | Yes | Yes (`pip check`, `pytest`) | Yes |
| `R2` | JWT, `X-MCP-Token`, `owner_id`, `audit_logs` | Yes | Yes (`11 passed`) | Yes |
| `R3` | Alembic migrations (`0001`–`0004`) | Yes | Yes (`siki_alembic_test`) | Yes |
| `R4` | Daily work, `GovernanceView`, `LinkedInView` | Yes | Backend `pytest` + `tsc` | Partial (no frontend E2E; `page.tsx` 1,180 lines) |
| `R5` | `automations` & `integrations` Registry | Yes | Yes (`test_r5_registry`, `tsc`) | Yes |
| `R6` | `record_embeddings` (`pgvector`) & `ai_client.py` | Foundation Only | Status/fallback `pytest` | **No** (`generate_chat_reply()` unused; 0 embedding queries — wired in `E5`) |
| `R7` | `docker-compose.yml` (`full` profile) & `VPS_DEPLOYMENT.md` | Yes | Syntax check (`exit 0`) | **No** (runtime smoke test queued in `E1.7`) |
