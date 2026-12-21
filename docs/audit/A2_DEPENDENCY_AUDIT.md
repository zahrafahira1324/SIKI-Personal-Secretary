# A2 — Dependency and Environment Audit

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Package Metadata Inspection (`pip show`, `node`, `npm`, `package.json`)

## Python Environment & FastAPI 0.168.3 Identity
- **Python:** `3.13.7` (`backend/.venv`)
- **Node.js / npm:** `v22.18.0` / `10.9.3`
- **Investigation of `fastapi 0.168.3`:** Confirmed **legitimate official PyPI package** via `pip show fastapi`:
  - **Author:** Sebastián Ramírez (`tiangolo@gmail.com`)
  - **Home-page:** `https://github.com/fastapi/fastapi`
  - **License:** `MIT`
  - **Dependencies:** `annotated-doc`, `anyio`, `opentelemetry-api`, `pydantic`, `starlette`, `typing-extensions`, `typing-inspection`
  - **Cause of drift:** `backend/requirements.txt` pins `fastapi==0.115.6`, which is incompatible with `starlette 1.10.0` (installed transitively by `mcp 2.3.0`). FastAPI was upgraded in `.venv` during Phase 5.1 without updating `backend/requirements.txt`.

## Comparison Matrix

| Package | `requirements.txt` / `package.json` | Installed (`.venv` / `node_modules`) | `Dockerfile` Behavior | Status / Drift |
| :--- | :--- | :--- | :--- | :--- |
| `fastapi` | `==0.115.6` | `0.168.3` | Installs `0.115.6` | **DRIFT (High)** |
| `starlette` | (transitive) | `1.10.0` | Resolves `<0.42.0` if no `mcp` | **DRIFT (High when paired with `mcp`)** |
| `uvicorn` | `==0.34.0` | `0.34.0` | Installs `0.34.0` | Matched |
| `sqlalchemy` | `==2.0.36` | `2.0.36` | Installs `2.0.36` | Matched |
| `psycopg[binary]` | `==3.2.3` | `3.2.3` | Installs `3.2.3` | Matched |
| `pydantic-settings` | `==2.7.0` | `2.7.0` | Installs `2.7.0` | Matched |
| `pydantic` | (transitive) | `2.14.4` | Resolves latest compatible | Matched |
| `mcp` | `>=1.2.0` (`mcp_server/requirements.txt`) | `2.3.0` | Not in `backend/Dockerfile` | Unpinned upper bound |
| `httpx` | `>=0.27.0` (`mcp_server/requirements.txt`) | `0.29.0` | Missing from `backend/requirements.txt` | Missing dev/test pin |
| `pytest` | Not declared | `9.2.0` | Missing | Missing dev/test pin |
| `next` | `15.1.0` | Lockfile pinned | `npm ci` | Matched |
| `react` / `react-dom` | `^19.0.0` | Lockfile pinned | `npm ci` | Matched |
| `gsap` | `^3.15.1` | Lockfile pinned | `npm ci` | Matched |
| `tailwindcss` | `^3.4.17` | Lockfile pinned | `npm ci` | Matched |
| `typescript` | `^5.7.2` | Lockfile pinned | `npm ci` | Matched |

## Findings

| Finding ID | Category | Severity | Evidence | Affected Files | Potential Impact | Recommended Remediation | Dependencies & Risks | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| DEP-01 | Python Drift | **High** | `requirements.txt` pins `fastapi==0.115.6`; `.venv` runs `0.168.3` alongside `starlette 1.10.0` | `backend/requirements.txt`, `backend/Dockerfile` | Fresh installs or Docker builds diverge from tested local `.venv` | Pin `fastapi==0.168.3` (or full lockfile via `pip freeze`) and align `starlette` | Re-run `pytest` after updating | High |
| DEP-02 | Missing Test Deps | **Medium** | `pytest 9.2.0` and `httpx 0.29.0` are installed locally but absent from `backend/requirements.txt` | `backend/requirements.txt` | CI/fresh setup cannot run `backend/tests/test_api.py` | Create `backend/requirements-dev.txt` with `pytest` and `httpx` | None | High |
| DEP-03 | Unpinned MCP SDK | **Medium** | `mcp_server/requirements.txt` uses `mcp>=1.2.0` (no upper bound) | `mcp_server/requirements.txt` | Future major release (`mcp 3.x`) could break `MCPServer` imports | Pin `mcp>=2.0.0,<3.0.0` | None | High |
| DEP-04 | Docker Scope Gap | **Low** | `backend/Dockerfile` & `frontend/Dockerfile` exist but are not referenced in `docker-compose.yml` | `docker-compose.yml`, Dockerfiles | Reproducibility of full stack in containers is unverified | Add optional Compose profiles when ready for containerized dev/prod | Requires `DEP-01` first | High |
