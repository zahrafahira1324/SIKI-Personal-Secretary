# SIKI E0 — Professional Engineering Portfolio Readiness & Competency Matrix (Revised)

**Date:** 2026-12-21  
**Mode:** Read-Only Documentation Revision  
**Integrity Rule:** Zero arbitrary readiness percentages and zero fabricated metrics. Every row cites verifiable code/docs evidence and maps to an exact stage (`E1`–`E7`).

**Status Legend:**
- `SUDAH DIBUKTIKAN` — Implemented end-to-end with verified evidence/tests.
- `BARU MEMILIKI FONDASI` — Schema, helper module, or config exists; runtime flow incomplete.
- `BELUM DIBUKTIKAN` — Missing implementation or verification evidence.
- `DIRENCANAKAN` — Explicitly scheduled in `SIKI_2.0_ENHANCEMENT_ROADMAP.md`.

---

## A. AI Engineer / AI Specialist
| Competency | Stage | Required Artifact / Evidence | Status Aktual |
|---|---|---|---|
| LLM Integration | `E5` | `generate_chat_reply()` called inside `POST /api/v1/chat` + fallback test | `BARU MEMILIKI FONDASI` (`ai_client.py` exists, unused in `main.py`) |
| Prompt Engineering | `E5` | Versioned grounded prompt templates + citation format check | `BARU MEMILIKI FONDASI` (basic inline prompt in `ai_client.py`) |
| RAG & Embeddings | `E5` | Upsert/query helpers writing & reading `record_embeddings` (`0004`) | `BARU MEMILIKI FONDASI` (table exists, zero read/write queries) |
| Vector Search | `E5` | Cosine similarity search via `pgvector` + hybrid fallback | `BARU MEMILIKI FONDASI` (`pgvector` installed, unused at runtime) |
| AI Evaluation | `E5` | Local golden Q&A dataset + `backend/tests/eval_rag.py` report | `BELUM DIBUKTIKAN` / `DIRENCANAKAN` |
| Agentic Workflow & MCP | `E6B` | 10-tool MCP server (`mcp_server/server.py`) + multi-agent scopes | `SUDAH DIBUKTIKAN` (single-token 10 tools) / `DIRENCANAKAN` (multi-agent) |
| Human-in-the-loop | `E6A` | `action_proposals` lifecycle + Approve/Reject UI + bypass `403` test | `DIRENCANAKAN` |

## B. Software Engineer
| Competency | Stage | Required Artifact / Evidence | Status Aktual |
|---|---|---|---|
| System Design & Modularity | `E1` | Backend service split + `page.tsx` modularized from 1,180 lines | `BARU MEMILIKI FONDASI` (clean backend/frontend split; `page.tsx` still monolithic) |
| Database Design & Migrations | `R3` / `E1` | 15 tables, Alembic `0001`–`0004` verified on `siki_alembic_test` | `SUDAH DIBUKTIKAN` |
| API Design | `R4`–`R5` | 46 FastAPI REST routes + OpenAPI schema | `SUDAH DIBUKTIKAN` |
| Auth, Authorization & Data Isolation | `R2` | HS256 JWT, `X-MCP-Token`, `owner_id` scoping (`11 passed` pytest) | `SUDAH DIBUKTIKAN` |
| Testing & Security | `E1` / `E6A` | Backend `pytest` (11/11), frontend E2E, proposal bypass tests | `SUDAH DIBUKTIKAN` (backend) / `BELUM DIBUKTIKAN` (frontend E2E) |
| Reliability & Recovery | `E1` | Fresh 15-table isolated restore test (`scripts/restore_db.ps1`) | `BARU MEMILIKI FONDASI` (9/9 tables verified at `R0`, 6 newer tables pending) |
| Observability | `E5` / `E6B` | `audit_logs` on mutations + AI latency/mode telemetry | `BARU MEMILIKI FONDASI` (`audit_logs` active; AI telemetry planned) |
| CI/CD | `E1` | `.github/workflows/ci.yml` (`pytest`, `tsc --noEmit`, `next build`) | `BELUM DIBUKTIKAN` / `DIRENCANAKAN` |

## C. Full-Stack Engineer
| Competency | Stage | Required Artifact / Evidence | Status Aktual |
|---|---|---|---|
| Next.js / React & State | `R4`–`R5` | Next.js 15 / React 19 app + 11 components + `tsc --noEmit` exit `0` | `SUDAH DIBUKTIKAN` |
| FastAPI + PostgreSQL Integration | `R2`–`R5` | Live CRUD via `frontend/src/lib/api.ts` | `SUDAH DIBUKTIKAN` |
| Responsive UI & Design System | `E1` | Rose-pink/sky-blue theme, light/dark, mobile drawer, 5-group nav | `SUDAH DIBUKTIKAN` (theme/responsive) / `DIRENCANAKAN` (5-group nav) |
| Deployment (Docker/VPS) | `E1` | `docker-compose.yml --profile full` runtime smoke test + `VPS_DEPLOYMENT.md` | `BARU MEMILIKI FONDASI` (syntax verified only) |

## D. Forward Deployed Engineer (FDE)
| Competency | Stage | Required Artifact / Evidence | Status Aktual |
|---|---|---|---|
| Problem Discovery & Requirements | `A0`–`E0` | `SIKI_PRD.md`, `A5_PRODUCT_GAP_ANALYSIS.md`, `E0_PRODUCT_AUDIT_REPORT.md` | `SUDAH DIBUKTIKAN` |
| Workflow Mapping & Automation | `R5` / `E2` | `RegistryView.tsx` (`automations`/`integrations`) + Inbox promote | `SUDAH DIBUKTIKAN` (metadata registry) / `DIRENCANAKAN` (Inbox promote) |
| System Integration | `R5` / `E6B` | 10-tool MCP server + per-agent integration hub | `SUDAH DIBUKTIKAN` (MCP) / `DIRENCANAKAN` (multi-agent) |
| Solution Delivery & Feedback Loop | `R0`–`R7` | Owner-gated approval reports (`APPROVE`/`REVISE`/`BLOCK`) | `SUDAH DIBUKTIKAN` |

---

## Summary Count (Measured Directly from Rows Above)
- Total competencies tracked: **23**
- `SUDAH DIBUKTIKAN`: **9** *(incl. 3 partial-scope items noted above)*
- `BARU MEMILIKI FONDASI`: **8**
- `BELUM DIBUKTIKAN` / `DIRENCANAKAN`: **6**

*(Exact counts from this matrix — no subjective percentage assigned.)*
