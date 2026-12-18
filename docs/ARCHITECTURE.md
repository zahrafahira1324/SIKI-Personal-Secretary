# SIKI — Architecture & Technology Decisions (Phase 0.4)

> **Status:** `PROPOSED` — Pending Owner Approval  
> **Primary Inputs:** `SIKI_PRD.md`, `docs/REQUIREMENTS.md`, `docs/ENVIRONMENT_AUDIT.md`, `DEC-001`..`DEC-003`

---

## 1. High-Level System Architecture
```text
[Owner Browser] ──► [Core Web UI (Port 3001)]
                         │
                         ▼
[AI Agents / LLMs] ──► [MCP Server] ──► [Backend API (Port 8000)]
                                              │
                                              ▼
                                 [Dedicated PostgreSQL 17 + pgvector]
                                        (Docker, Port 5435)
```

## 2. Technology Evaluation & Proposed Stack
Based on the verified Phase 0.2 environment (`Python 3.13.7`, `Node.js v22.18.0`, `Docker 29.7.2`) and port availability (`3000`, `5000`, `5432`, `8080` occupied; `8000` free):

| Layer | Proposed Choice | Rationale | Status |
| :--- | :--- | :--- | :--- |
| **Database** | PostgreSQL 17 (`pgvector/pgvector:pg17` in dedicated Docker) | Meets `DEC-003` isolation + future RAG vector search | `PROPOSED` |
| **Backend API** | Python 3.13 + FastAPI + SQLAlchemy + Alembic | Native fit for Python 3.13, MCP SDK, and AI/RAG | `PROPOSED` |
| **Core UI** | Next.js (React + TypeScript) + Tailwind CSS | Fits Node v22; supports rose-pink theme, light/dark, autosave | `PROPOSED` |
| **MCP Server** | Python MCP SDK (stdio / SSE) | Direct integration with FastAPI & PostgreSQL | `PROPOSED` |
| **Ports** | DB: `5435`, Backend: `8000`, UI: `3001` | Avoids conflicts with `3000`, `5000`, `5432`, `8080` | `PROPOSED` |

## 3. Security Architecture
- **Local-First & Isolation:** Dedicated Docker network and persistent volume for SIKI PostgreSQL; zero shared credentials with existing containers.
- **Permission Model:** Trusted MCP `create` for routine structured logs; explicit owner approval required for sensitive updates and all deletions (`DEC-002`).
- **Classification Guardrails:** `secret` and `confidential` records are excluded from external LLM/LinkedIn draft generation by default.

## 4. Proposed Architecture Decision Records (ADRs)
- **ADR-001:** FastAPI + SQLAlchemy + Alembic for Backend API (`PROPOSED`)
- **ADR-002:** Next.js + TypeScript + Tailwind CSS for Core UI (`PROPOSED`)
- **ADR-003:** Dedicated `pgvector/pgvector:pg17` Docker container on port `5435` (`PROPOSED`)
- **ADR-004:** Non-conflicting local ports (`UI: 3001`, `API: 8000`, `DB: 5435`) (`PROPOSED`)
- **ADR-005:** Local-first secret management via `.env` (gitignored) (`PROPOSED`)
