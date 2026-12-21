# A1 — Technology Stack Inventory

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Inventory

## Verified Stack

| Layer | Component | Declared Version | Installed / Runtime Version | Evidence / Path | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Frontend | Next.js | `15.1.0` | `15.1.0` | `frontend/package.json` | Verified |
| Frontend | React / React DOM | `^19.0.0` | `19.x` | `frontend/package.json` | Verified |
| Frontend | TypeScript | `^5.7.2` | `5.x` | `frontend/package.json`, `tsconfig.json` | Verified |
| Frontend | Tailwind CSS | `^3.4.17` | `3.x` | `frontend/package.json`, `tailwind.config.ts` | Verified |
| Frontend | GSAP | `^3.15.1` | `3.x` | `frontend/package.json` | Verified |
| Frontend | Web Audio API | Built-in browser API | N/A | `frontend/src/lib/petSounds.ts` | Verified |
| Backend | Python | `3.13` (Dockerfile) | `3.13.7` | `backend/.venv`, `backend/Dockerfile` | Verified |
| Backend | FastAPI | `0.115.6` *(DRIFT)* | `0.168.3` | `backend/requirements.txt` vs `.venv` | Verified |
| Backend | Uvicorn | `0.34.0` | `0.34.0` | `backend/requirements.txt` vs `.venv` | Verified |
| Backend | Starlette | (transitive) | `1.10.0` | `.venv` metadata | Verified |
| Backend | SQLAlchemy | `2.0.36` | `2.0.36` | `backend/requirements.txt` vs `.venv` | Verified |
| Backend | psycopg[binary] | `3.2.3` | `3.2.3` | `backend/requirements.txt` vs `.venv` | Verified |
| Backend | pydantic-settings | `2.7.0` | `2.7.0` | `backend/requirements.txt` vs `.venv` | Verified |
| Backend | httpx | (in `mcp_server/requirements.txt` only) | `0.29.0` | `.venv` metadata | Verified |
| Testing | pytest | *(MISSING from requirements.txt)* | `9.2.0` | `.venv` metadata, `backend/tests/test_api.py` | Verified |
| MCP | mcp SDK | `>=1.2.0` | `2.3.0` | `mcp_server/requirements.txt` vs `.venv` | Verified |
| Database | PostgreSQL + pgvector | `pgvector/pgvector:pg17` | `pg17` (`vector 1.0.0`, `pgcrypto 1.3`) | `docker-compose.yml`, `psql` | Verified |
| LLM / AI | Ollama | Not declared | Port `11434` not listening | Port & code scan | Verified (Not Present) |

## Findings Table

| Finding ID | Description | Evidence | File Path / Config | Status | Potential Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| A1-TECH-01 | `backend/requirements.txt` pins `fastapi==0.115.6`, drifting from installed `0.168.3` | `importlib.metadata.version('fastapi')` returned `0.168.3` | `backend/requirements.txt` | Verified | **High** — rebuilding `backend/Dockerfile` or a fresh venv will hit the `fastapi`/`starlette 1.10.0` incompatibility |
| A1-TECH-02 | `pytest` (`9.2.0`) and `httpx` (`0.29.0`) are installed in `.venv` but omitted from `backend/requirements.txt` | `backend/requirements.txt` lists only 5 packages | `backend/requirements.txt` | Verified | Medium — fresh installs cannot run `pytest` / `TestClient` without manual installs |
| A1-TECH-03 | `mcp>=1.2.0` installs `mcp 2.3.0` (unpinned upper bound) | `importlib.metadata.version('mcp')` returned `2.3.0` | `mcp_server/requirements.txt` | Verified | Medium — breaking v2 API (`MCPServer` vs `FastMCP`) could affect fresh installs |
| A1-TECH-04 | Frontend has zero test framework configured | `frontend/package.json` scripts contain only `dev`, `build`, `start` | `frontend/package.json` | Verified | Medium — frontend validation relies on `tsc --noEmit` and manual browser checks |
| A1-TECH-05 | No ORM migration library (e.g., Alembic) is installed or configured | Absent from `requirements.txt` and repo tree | `backend/` | Verified | Medium — manual DDL changes increase schema drift risk |
