# SIKI — Personal Secretary and Knowledge Management System

SIKI is a **personal, local-first project memory and work secretary** built with a disciplined, phase-gated development process.

## Current Status
- **Phase 0 (0.1–0.5):** APPROVED & COMPLETED
- **Phase 1 (Database):** APPROVED & COMPLETED (`siki-postgres` on port `5435`)
- **Phase 2.1 (Backend API Foundation):** Implemented — Pending Owner Approval

## Quick Start (Local Development)
1. **Database:** `docker compose up -d` (starts `siki-postgres` on `localhost:5435` using `.env`)
2. **Backend API:**
   ```powershell
   $env:PYTHONPATH = "backend"
   .\backend\.venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   API Docs: `http://localhost:8000/docs`

## Documentation
- [SIKI PRD](SIKI_PRD.md)
- [SIKI Master Task List](SIKI_TASK_LIST.md)
- [Master Specification](docs/MASTER_SPECIFICATION.md)
- [Project Governance](docs/PROJECT_GOVERNANCE.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Environment Audit](docs/ENVIRONMENT_AUDIT.md)
- [Requirements Alignment](docs/REQUIREMENTS.md)
- [Architecture & ADRs](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Backend API Docs](docs/BACKEND_API.md)
- [Project Status](docs/PROJECT_STATUS.md)
- [Decision Log](docs/DECISION_LOG.md)
- [Changelog](docs/CHANGELOG.md)
