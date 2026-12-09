# SIKI Decision Log

| ID | Date | Decision | Meaning & Rationale | Approval Status |
| :--- | :--- | :--- | :--- | :--- |
| DEC-001 | 2026-12-02 | Adopt mandatory development sequence: `Database → Backend → Core UI → MCP → Knowledge Processing → LinkedIn → RAG → Testing → Deployment` | Establishes the fixed build order so foundational data and API layers are stable before UI, integrations, and AI/RAG capabilities. Reflects the explicit Phase 0.1 requirement. | Approved (Owner — Phase 0.1) |
| DEC-002 | 2026-12-02 | Defer `git init`, `git commit`, and `git push` during Phase 0.1 | Keeps the workspace uncommitted and unconnected to the existing private GitHub repository until Phase 0.1 governance is approved. Reflects the explicit Phase 0.1 requirement ("Do not commit or push files yet", "Do not push anything to GitHub during this phase"). | Approved (Owner — Phase 0.1) |
| DEC-003 | 2026-12-03 | Use a dedicated, isolated PostgreSQL Docker instance for SIKI | SIKI must use its own dedicated PostgreSQL Docker container, dedicated SIKI database, dedicated persistent Docker volume, separate credentials/env config, and independent backup/recovery strategy, with no sharing of existing project databases. Implementation deferred to the Database phase. | Approved (Owner — Phase 0.2) |
