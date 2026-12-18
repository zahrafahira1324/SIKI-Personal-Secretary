# SIKI — Product & Requirements Alignment (Phase 0.3)

> **Primary Source:** [SIKI_PRD.md](../SIKI_PRD.md) (v0.1.0) & [SIKI_TASK_LIST.md](../SIKI_TASK_LIST.md) (v0.1.0)  
> **Status:** Pending Owner Review (Phase 0.3)

---

## 1. Product Vision & Local-First Principle (0.3.1)
- **Vision:** SIKI is a **personal, local-first project memory and work secretary** (web-based) that stores, organizes, searches, and reuses work/project context across AI conversations, manual notes, documents, decisions, technical changes, and test results.
- **Local-First Principle:** All core data, notes, and project context reside in SIKI's dedicated local PostgreSQL instance (`DEC-003`). External AI/cloud services are never sent company data, credentials, or sensitive documents without explicit owner permission.
- **System Relationship:** Web UI ↔ Backend API ↔ Dedicated PostgreSQL ↔ MCP Server ↔ Authorized AI Agents/LLMs.
- **Boundaries:** SIKI does not autonomously modify systems, delete data, or publish LinkedIn posts; it separates personal workspace from company/work projects via classification.

## 2. Users & Permissions (0.3.2)
- **Owner Persona:** Full control over all projects, approvals (`Approve` / `Revise` / `Block`), sensitive updates/deletions, and agent revocation.
- **Trusted AI Agent Persona:** Trusted for routine structured `create` operations via MCP (`DEC-002`); sensitive updates and deletions require explicit owner approval.
- **Read-Only Collaborator (MVP):** Deferred / Out of scope for MVP unless explicitly approved by owner.

## 3. Information Taxonomy (0.3.3)
- **Record Categories:** `requirement`, `correction`, `analysis`, `proposal`, `decision`, `implementation`, `test`, `issue`, `pending`, `summary`.
- **Classification Levels:** `public`, `internal`, `confidential`, `secret`, `personal`.
- **Timestamps:** `occurred_at` (when the work/event happened) vs `recorded_at` (when SIKI persisted it).

## 4. Core Modules (0.3.4)
- Dashboard, Workspace/Notes, Projects, Knowledge, Issues, Documentation, LinkedIn (draft-only), Search.

## 5. Key User Journeys (0.3.5)
- Manual note capture, MCP activity capture, Daily summary, Project context retrieval, Decision proposal & approval, Issue investigation, Documentation draft, LinkedIn draft.

## 6. MVP Scope & Acceptance (0.3.6)
- **In Scope (P0/P1):** Core Database, Backend API, Core Web UI (rose-pink, hybrid workspace, light/dark, autosave), MCP Server (hybrid capture + trusted create), Knowledge Processing, LinkedIn draft generator, Search/RAG.
- **Out of Scope:** Autonomous publishing, autonomous destructive actions, multi-tenant SaaS, sharing existing Allure/other project databases.
- **Pending Owner Decisions (TBD):** Final frontend/backend frameworks, ORM, migration tool, auth provider, editor library, vector DB, embedding model, and local LLM.
