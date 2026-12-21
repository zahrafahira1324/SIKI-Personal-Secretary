# SIKI 2.0 — Portfolio Evidence Register

**Integrity Rule:** Never fabricate user counts, benchmarks, cost savings, or production claims. Mark items strictly as `VERIFIED`, `FOUNDATION`, or `PLANNED`.

| ID | Track | Competency | Stage | Technical Implementation / Artifact | Verification / Test Evidence | Measurable Outcome | Status |
|---|---|---|---|---|---|---|---|
| `EV-01` | Software / Full-Stack | DB Modeling & Migrations | `R3` | 15 tables, Alembic `0001`–`0004` | `upgrade/downgrade/upgrade` on `siki_alembic_test` | Zero data loss across 4 revisions | `VERIFIED` |
| `EV-02` | Software / Security | Auth & Data Isolation | `R2` | `backend/app/auth.py` (HS256 JWT + `X-MCP-Token`) | `pytest` (`11 passed in 3.09s`) | Cross-user access & spoofed header blocked | `VERIFIED` |
| `EV-03` | AI / FDE | MCP Tool Integration | `R5` / `E6B` | `mcp_server/server.py` (10 tools) | Scoped token tests | 10 structured tools connected | `VERIFIED` (single-token) |
| `EV-04` | FDE | Backup & DR Readiness | `R0` / `E1.2` | `scripts/backup_db.ps1`, `restore_db.ps1` | 9/9 tables verified (`R0`); 15/15 pending (`E1.2`) | Isolated restore verified for `R0` schema | `FOUNDATION` (15-table pending) |
| `EV-05` | Full-Stack | CI/CD & Full Docker | `E1.6`–`E1.7` | `.github/workflows/ci.yml`, `docker-compose.yml` | Syntax check `exit 0`; runtime pending | Automated quality gate | `PLANNED` |
| `EV-06` | AI | Human-in-the-Loop Safety | `E6A` | `action_proposals` + `idempotency_key` | Bypass `403` + duplicate tests | Zero unapproved sensitive mutations | `PLANNED` |
| `EV-07` | AI | Live RAG & Evaluation | `E5` | `ai_client.py` + `rag.py` + `eval_rag.py` | Golden Q&A eval report + fallback test | Grounded citations + offline resilience | `FOUNDATION` |
| `EV-08` | Software | Connected Knowledge | `E4` | `knowledge_links` + Related Items UI | Bi-directional link `pytest` | Traceable project-to-knowledge links | `PLANNED` |
| `EV-09` | FDE | Evidence-Backed Impact | `E7` | `achievements`, `skills`, `docs/portfolio/*` | Record ID validation | Verified portfolio narratives | `PLANNED` |
