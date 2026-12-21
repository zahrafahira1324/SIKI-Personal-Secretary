# SIKI — R2 Execution Report
**Security, Auth & Data Ownership Hardening**

**Status:** `READY FOR OWNER REVIEW` *(not yet APPROVED)*

### 1. Objective
Close Critical/High security findings from Phase A2 (`SEC-01`–`SEC-08`, `DB-01`–`DB-02`) by introducing signed JWT verification, scoped MCP service token auth, strict per-user data isolation, verified legacy ownership backfill, audit logging, and safe error handling.

### 2. Scope (`R2.1`–`R2.9`)
All tasks `R2.1` through `R2.9` per `docs/audit/A6_DETAILED_TASK_LIST.md`.

### 3. Implementation
- **JWT & MCP Service Token Auth (`backend/app/auth.py`):** HS256 JWT with expiry (`SIKI_JWT_EXPIRE_HOURS=24`), `get_current_user` (strict JWT required), `get_actor` (accepts JWT or `X-MCP-Token` matched with `secrets.compare_digest`), and `write_audit_log`.
- **Backup & Ownership Verification (`docs/audit/R2_DATA_OWNERSHIP_BACKFILL.md`):** Took fresh backup `backups/siki_20261221_105447.dump`, verified primary owner `Fakhirah` (`331bfea7-8fa7-4be4-a187-1ad4ca5b37ce`), added `itineraries.owner_id`, and backfilled legacy `webform-quotation` project.
- **Endpoint Hardening (`backend/app/main.py`, `backend/app/rag.py`):**
  - Replaced spoofable `X-User-Id` header with verified JWT/MCP identity across all endpoints.
  - Scoped all queries (`projects`, `records`, `daily_summaries`, `linkedin_drafts`, `search`, `chat`, `itineraries`) strictly to `owner_id`.
  - Restricted destructive/sensitive mutations (`DELETE /projects`, `DELETE /records`, `PUT /projects/*/links`, `PUT/DELETE /itinerary`) to owner JWT only (MCP service token cannot delete).
  - Explicit `PUT` field allowlists (`SEC-04`), sanitized `/health` error output (`SEC-05`), env-driven CORS origins (`SEC-06`), and `audit_logs` entries on mutations (`DB-04`).
- **Frontend & MCP Updates:** Added `frontend/src/lib/api.ts` (`Authorization: Bearer` + `401` session clearing), updated `page.tsx` & `ItineraryView.tsx`, and updated `mcp_server/server.py` to send `X-MCP-Token`.

### 4. Files Changed
- **Created:** `backend/app/auth.py`, `frontend/src/lib/api.ts`, `docs/audit/R2_DATA_OWNERSHIP_BACKFILL.md`, `docs/audit/R2_EXECUTION_REPORT.md`
- **Modified:** `.env.example`, `.env` *(local secrets added, never printed/committed)*, `db/init/001_schema.sql`, `backend/app/config.py`, `backend/app/rag.py`, `backend/app/main.py`, `backend/requirements.txt`, `backend/tests/test_api.py`, `mcp_server/server.py`, `frontend/src/app/page.tsx`, `frontend/src/components/ItineraryView.tsx`, `docs/PROJECT_STATUS.md`, `docs/CHANGELOG.md`, `docs/audit/A6_DETAILED_TASK_LIST.md`

### 5. Testing Results
- `pytest -v backend\tests\test_api.py`: **8 passed in 2.08s**
  - `test_health`: PASSED
  - `test_unauthenticated_blocked` (401 on all protected routes): PASSED
  - `test_invalid_jwt_rejected` (401): PASSED
  - `test_invalid_mcp_token_rejected` (401): PASSED
  - `test_spoofed_x_user_id_ignored_without_auth` (401): PASSED
  - `test_authenticated_reads` (JWT access across all endpoints): PASSED
  - `test_mcp_token_can_read_but_cannot_delete` (401 on delete): PASSED
  - `test_cross_user_isolation` (disjoint project lists, 404 on cross-user delete/update): PASSED
- `npx tsc --noEmit`: **PASSED** (exit `0`).

### 6. Security and Data Integrity
- No secrets printed or committed (`.env` and `backups/` remain gitignored).
- Fresh backup `backups/siki_20261221_105447.dump` verified before ownership backfill.
- Existing `localStorage` tokens from pre-R2 will return `401` once and cleanly prompt re-login to receive a signed JWT.

### 7. Documentation
Synced `docs/PROJECT_STATUS.md`, `docs/CHANGELOG.md`, `docs/audit/A6_DETAILED_TASK_LIST.md`, `docs/audit/R2_DATA_OWNERSHIP_BACKFILL.md`, and `docs/audit/R2_EXECUTION_REPORT.md`.

### 8. Remaining Issues
- Existing Antigravity MCP server process should be refreshed/restarted once so it loads the updated `mcp_server/server.py` (with `X-MCP-Token`).
- Users currently logged in on `http://localhost:3001` will need to sign in once more to receive a signed JWT.

### 9. Acceptance Criteria
- Unauthenticated API calls return `401`: **Passed**
- Spoofed `X-User-Id` rejected: **Passed**
- Cross-user isolation enforced (`isdisjoint` + `404`): **Passed**
- MCP token can read/create but cannot delete: **Passed**
- Legacy ownership verified & backed up before backfill: **Passed**
- `audit_logs` wired on mutations: **Passed**
- Explicit `PUT` allowlists & sanitized `/health`: **Passed**

### 10. Owner Decision
Please reply with:
- **`APPROVE`** — Close R2 and proceed to **R3 (Database Migration Strategy — Alembic)**
- **`REVISE`** — Request adjustments in R2
- **`BLOCK`** — Pause execution
