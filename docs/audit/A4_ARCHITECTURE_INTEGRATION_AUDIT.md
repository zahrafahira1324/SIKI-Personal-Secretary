# A4 — Architecture & Integration Audit

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Architectural Assessment

## Layer Evaluations

### 1. Frontend Architecture
- **Current State:** Next.js 15 App Router with a **monolithic `frontend/src/app/page.tsx` (1,159 lines)** acting as a client-side state router (`activeNav`), alongside focused components (`AuthGate`, `CommandPalette`, `ItineraryView`, `MarkdownView`, `MdVisualizer`, `PetGameView`, `SikiMascot`).
- **Bottlenecks / Debt:** Hard to maintain `page.tsx` as new modules are added; no URL deep-linking (e.g., `/projects`, `/workspace`, `/itinerary`); `localStorage` used for reminders, packing lists, mascot preferences, and pet stats (`BKP-02`).

### 2. Backend Architecture
- **Current State:** FastAPI (`backend/app/main.py`, 579 lines) with small helper modules (`knowledge.py`, `linkedin.py`, `rag.py`, `db.py`, `config.py`).
- **Bottlenecks / Debt:** All routes and Pydantic schemas live in `main.py`; raw SQLAlchemy `text()` queries with no ORM models or Alembic migration history (`DB-03`); `requirements.txt` drifts from `.venv` (`DEP-01`).

### 3. Database Design
- **Current State:** `PostgreSQL 17.12` (`pgvector/pgvector:pg17`) in dedicated Docker container `siki-postgres` (9 tables, `vector 1.0.0`, `pgcrypto 1.3`).
- **Gaps:** `itineraries` lacks `owner_id` (`DB-01`); `projects.owner_id` is nullable (`DB-02`); `audit_logs`, `decisions`, and `issues` tables are unused by API routes (`DB-04`).

### 4. Authentication & Authorization
- **Current State:** PBKDF2-SHA256 hashing is solid, **but** no JWT/session verification exists (`SEC-01`, `SEC-02`, `SEC-03`).

### 5. MCP Architecture
- **Current State:** `mcp_server/server.py` (166 lines) runs `mcp 2.3.0` over stdio, forwarding HTTP requests to `http://127.0.0.1:8000` with 10 tools and no destructive `delete` tool (`DEC-002`).
- **Risk:** Needs scoped `SIKI_MCP_TOKEN` and `audit_logs` recording once JWT auth is turned on (`SEC-07`).

### 6. AI & Ollama Readiness
- **Current State:** **Not implemented.** Port `11434` is not listening; no `ollama` binary or LLM env vars exist (`AI-01`). Current `/api/v1/chat` is deterministic keyword/token search with `content_md` snippets + personality templates.
- **Readiness:** `pgvector 1.0.0` is already installed in PostgreSQL, so semantic RAG + optional local Ollama can be added cleanly later without changing the DB engine.

### 7. External Integrations Readiness
| Integration | Readiness | Notes |
| :--- | :--- | :--- |
| **n8n** | **Link/Context Ready** | Referenced via `projects.context_links` and record text; no webhook/API automation yet |
| **GitHub** | **Link/Context Ready** | Repo tracked manually; no GitHub API webhook sync yet |
| **Email** | **Not Implemented** | No SMTP/IMAP config; not needed for local-first MVP |
| **File & Document Mgmt** | **Client-side `.md` Only** | `MdVisualizer.tsx` reads `.md`/`.txt` locally and saves text to `records`; no binary file/PDF upload storage |

### 8. Logging, Auditability & Deployment
- **Auditability:** `audit_logs` table exists but receives zero writes.
- **Local Deployment:** `siki-postgres` runs in Docker; Backend (`8000`) and Frontend (`3001`) run directly on host. `backend/Dockerfile` & `frontend/Dockerfile` exist but are not wired into `docker-compose.yml` (`DEP-04`).
- **Future VPS Deployment:** Must resolve `SEC-01`–`SEC-05`, `DEP-01`–`DEP-03`, `BKP-01`, and Alembic (`DB-03`) before any public VPS deployment.
