# A1 — Existing Architecture Discovery

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Discovery

## Architecture Diagram (Verified Components Only)

```mermaid
flowchart LR
    Browser["Owner Browser (Desktop / Mobile)"]
    UI["Next.js 15 Frontend (Port 3001)<br/>SPA State Nav + API Rewrites"]
    API["FastAPI Backend (Port 8000)<br/>SQLAlchemy Core + psycopg"]
    DB["Docker: siki-postgres (Port 5435)<br/>pgvector/pgvector:pg17 (9 Tables)"]
    MCP["MCP Server (stdio)<br/>mcp_server/server.py (10 Tools)"]
    Agent["Antigravity AI Agent"]
    LocalStorage["Browser localStorage<br/>(user, token, mascot, packing, pet, reminders)"]
    Ollama["Ollama / Local LLM (Port 11434)<br/>[UNVERIFIED / NOT INTEGRATED]"]

    Browser --> UI
    UI --> LocalStorage
    UI -- "/api/* & /health proxy" --> API
    API -- "SQLAlchemy + psycopg" --> DB
    Agent -- "MCP stdio" --> MCP
    MCP -- "HTTP (httpx)" --> API
    API -. "Not connected" .- Ollama
```

## Findings Table

| Finding ID | Description | Evidence | File Path / Config | Status | Potential Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A1-01 | Frontend uses Next.js 15 App Router with a single-page client state router (`activeNav`) rather than multi-route pages | Only `src/app/page.tsx` exists; switches between 10 views (`Dashboard`, `Workspace`, `Board`, `Visualizer`, `Itinerary`, `Pet & Game`, `Projects`, `Knowledge`, `Issues`, `LinkedIn`) | `frontend/src/app/page.tsx` | Verified | Medium — large monolithic `page.tsx`; no deep-link URLs per module |
| A1-02 | Frontend proxies `/api/*` and `/health` to Backend `http://127.0.0.1:8000` via Next.js rewrites | `rewrites()` returns destinations for `/api/:path*` and `/health` | `frontend/next.config.mjs` | Verified | Low — enables single-port access and Cloudflare Quick Tunnel |
| A1-03 | Some client state persists only in browser `localStorage` (not PostgreSQL) | `siki_user`, `siki_token`, `siki_mascot_prefs`, `siki_packing_list`, `siki_pet_stats`, `siki_pet_reminders` | `frontend/src/app/page.tsx`, `ItineraryView.tsx`, `PetGameView.tsx` | Verified | Medium — data in `localStorage` does not sync across browsers/devices |
| A1-04 | Backend uses FastAPI with direct SQLAlchemy `text()` queries; no ORM model classes or migration tool (e.g., Alembic) | All routes live in `backend/app/main.py` using `SessionLocal()` and raw SQL `text(...)` | `backend/app/main.py`, `backend/app/db.py` | Verified | **Medium** — schema evolution relies on manual `ALTER TABLE` + updating `001_schema.sql` |
| A1-05 | Authentication uses PBKDF2-SHA256 hashing for login/register, **but API endpoints do not enforce token verification** | `login()`/`register()` return `secrets.token_urlsafe(32)` without server-side session storage; `list_projects`/`create_project` accept client-supplied `X-User-Id` header | `backend/app/main.py` | Verified | **High** — authorization gap; `X-User-Id` is spoofable and other routes (`/records`, `/itinerary`, `/knowledge`, `/linkedin`) lack user scoping |
| A1-06 | Database runs 9 tables in `siki-postgres` with `vector 1.0.0` and `pgcrypto 1.3` extensions | `psql \dt` lists `audit_logs`, `daily_summaries`, `decisions`, `issues`, `itineraries`, `linkedin_drafts`, `projects`, `records`, `users` | `db/init/001_schema.sql` | Verified | Low — `audit_logs`, `decisions`, and `issues` tables exist in DB but have no dedicated API CRUD routes yet |
| A1-07 | Zero Ollama or external LLM integration exists in the codebase | `Select-String` found 0 matches for `ollama`, `11434`, `openai`, `anthropic`, or `gemini` across backend/frontend/mcp | `backend/app/*.py`, `frontend/src/**`, `mcp_server/*.py` | Verified | Medium — `/api/v1/chat` is currently deterministic keyword/token search + personality template |
| A1-08 | MCP Server (`mcp_server/server.py`) uses `mcp 2.3.0` (`MCPServer`) over stdio and exposes 10 HTTP-backed tools | Calls `http://127.0.0.1:8000` via `httpx`; includes category validation in `siki_create_record` | `mcp_server/server.py` | Verified | Low — no destructive `delete` tool exposed (consistent with `DEC-002`); lacks Itinerary/Standup/Update tools |
| A1-09 | `backend/Dockerfile` and `frontend/Dockerfile` exist but are NOT wired into `docker-compose.yml` | `docker-compose.yml` defines only `siki-postgres` | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` | Verified | Low — full-stack container orchestration not yet configured |
| A1-10 | `users.id` vs `projects.owner_id` FK and `itineraries` schema were applied via live `ALTER/CREATE TABLE` | `db/init/001_schema.sql` updated to match (`owner_id`, `context_links`, `users`, `itineraries`, `category`) | `db/init/001_schema.sql` | Verified | Medium — fresh container init matches, though no automated migration history exists |
