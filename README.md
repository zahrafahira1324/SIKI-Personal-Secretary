# SIKI — Personal Secretary and Knowledge Management System

SIKI is a **personal, local-first project memory and work secretary** built with a disciplined, phase-gated development process.

## Current Status
- **Baseline (Phase 0–9 / v0.1.0 → v9.7.3):** Completed & Operational
- **Post-Audit Phase R0 (Backup & Safety Net):** **APPROVED** (2026-12-21)
- **Post-Audit Phase R1 (Dependency Stabilization & Decision Log Reconciliation):** **READY FOR OWNER REVIEW** (2026-12-21)
- **Next Phase:** Phase R2 — Security, Auth & Data Ownership Hardening (Awaiting R1 approval)

## Quick Start (Local Development)
1. **Database (`siki-postgres`, port `5435`):**
   ```powershell
   docker compose up -d
   ```
2. **Backend API (port `8000`):**
   ```powershell
   $env:PYTHONPATH = "backend"
   .\backend\.venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   API Docs: `http://127.0.0.1:8000/docs`
3. **Frontend Web UI (port `3001`):**
   ```powershell
   cd frontend
   npm run dev
   ```
   Web UI: `http://localhost:3001`
4. **MCP Server (Antigravity / stdio):**
   ```powershell
   .\backend\.venv\Scripts\python mcp_server\server.py
   ```
5. **Database Backup & Isolated Restore Verification:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\backup_db.ps1
   powershell -ExecutionPolicy Bypass -File scripts\restore_db.ps1 -DumpFile backups\siki_YYYYMMDD_HHMMSS.dump
   ```

## Core Features
- **Dashboard & Smart Mascot Chatbot:** Search over `title` & `content_md` with WIB timestamps, `🤖 MCP` / `👤 Manual` badges, and customizable GSAP mascot.
- **Workspace & Issues:** Markdown CRUD (`MarkdownView` with tables, auto flowcharts, checklists, code blocks), Table/Timeline toggle, and filters.
- **Board:** Clean 3-column Kanban (`Issue / Kendala` · `Pending / Rencana` · `Selesai`).
- **Visualizer:** Drag-and-drop `.md` visualizer with auto flow map and save-to-Workspace.
- **Itinerary:** Travel planner with Flowchart/Table views, categories, Google Maps links, Rupiah budget estimator, Packing List, and WA copy.
- **Pet & Game:** Pou-style virtual pet & cute reminder buddy with GSAP animations and Web Audio sound effects.
- **Knowledge & LinkedIn:** Daily summaries, copy-ready Standup Report (WA/Email/Strata), and draft-only LinkedIn generator (`PRD:DEC-004`).
- **Command Palette:** Press `Ctrl+K` / `Cmd+K` for instant navigation.

## Documentation
- [SIKI PRD](SIKI_PRD.md) · [Master Task List](SIKI_TASK_LIST.md) · [Master Specification](docs/MASTER_SPECIFICATION.md)
- [Project Governance](docs/PROJECT_GOVERNANCE.md) · [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) · [Decision Log](docs/DECISION_LOG.md)
- [Environment Audit](docs/ENVIRONMENT_AUDIT.md) · [Requirements Alignment](docs/REQUIREMENTS.md) · [Architecture & ADRs](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md) · [Backend API Docs](docs/BACKEND_API.md) · [Frontend UI Docs](docs/FRONTEND_UI.md)
- [MCP Server Docs](docs/MCP_SERVER.md) · [Deployment Guide](docs/DEPLOYMENT.md)
- [Project Status](docs/PROJECT_STATUS.md) · [Changelog](docs/CHANGELOG.md)
- Post-Audit Roadmap & Reports: `docs/audit/`
