# A2 — Prioritized Remediation Plan

> **Audit Date:** 2026-12-21  
> **Status:** `PROPOSED` — No remediation has been implemented. Awaiting owner approval.

## Sequence

### 1. Immediate Security Fixes (Priority P0)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 1.1 | Implement signed JWT verification (`pyjwt` + `SIKI_JWT_SECRET` in `.env`) and `get_current_user` FastAPI dependency (`SEC-01`, `SEC-08`) | Medium | Owner approves JWT approach |
| 1.2 | Replace spoofable `X-User-Id` header with verified JWT user ID on all protected endpoints; add `SIKI_MCP_TOKEN` service token for MCP (`SEC-02`, `SEC-07`) | Medium | Step 1.1 |
| 1.3 | Add `owner_id` to `itineraries`, backfill legacy `NULL` rows on `projects`, enforce strict user-scoped queries (`SEC-03`, `DB-01`, `DB-02`) | Medium | Step 1.2 + backup completed first |
| 1.4 | Harden `update_record`/`update_itinerary_item` field allowlists and sanitize `/health` error detail (`SEC-04`, `SEC-05`) | Low | None |

### 2. Backup & Recovery Preparation (Priority P0)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 2.1 | Create `scripts/backup_db.ps1` and `scripts/restore_db.ps1`, take initial dump into gitignored `backups/`, verify restore on temp DB (`BKP-01`) | Low | Owner approval |

### 3. Dependency Stabilization (Priority P1)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 3.1 | Sync `backend/requirements.txt` with verified `fastapi==0.168.3` / `starlette==1.10.0`, add `backend/requirements-dev.txt` (`pytest`, `httpx`), cap `mcp>=2.0.0,<3.0.0` (`DEP-01`–`DEP-03`) | Low | Re-run `pytest` |

### 4. Database Migration Preparation (Priority P1)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 4.1 | Adopt Alembic with baseline stamp matching current 9-table PostgreSQL schema (`DB-03`) | Medium | Backup completed (`BKP-01`) |
| 4.2 | Wire `audit_logs` inserts for MCP and mutation actions (`DB-04`) | Low | Step 1.2 |

### 5. AI Integration Clarification (Priority P2)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 5.1 | Decide whether to install local Ollama (`11434`) or keep fast zero-RAM keyword/RAG search; keep `pgvector` ready for embeddings (`AI-01`) | Medium | RAM check & owner decision |

### 6. Longer-Term Architectural Improvements (Priority P2–P3)
| Step | Action | Complexity | Prerequisites |
| :--- | :--- | :--- | :--- |
| 6.1 | Migrate `localStorage` data (`reminders`, `packing_list`, `mascot_prefs`) into PostgreSQL (`BKP-02`) | Medium | Alembic (`4.1`) |
| 6.2 | Reconcile docs (`DECISION_LOG.md`, `README.md`, `PROJECT_STATUS.md`, `DATABASE_DESIGN.md`, `SIKI_PRD.md`) | Low | Owner confirms canonical `DEC-*` numbering |
| 6.3 | Split monolithic `frontend/src/app/page.tsx` into modular components/routes & add optional frontend tests | Medium | None |
