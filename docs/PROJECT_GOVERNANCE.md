# SIKI Project Governance

## 1. Project Vision
SIKI is a **Personal Secretary and Knowledge Management System** designed to centralize personal knowledge, workflows, scheduling, and integrations into a unified, secure, and extensible platform.

## 2. Development Objectives
- Build SIKI incrementally through small, well-scoped subphases.
- Maintain strict alignment with the owner's **Master Product & Technical Specification**.
- Prioritize **data integrity, security, and quality** over development speed.
- Keep the owner in full control of architectural decisions and phase progression.

## 3. Source of Requirements
- The **SIKI Master Product & Technical Specification** (`docs/MASTER_SPECIFICATION.md`) is the sole primary source of product and technical requirements.
- Unapproved features or requirements must never be invented or silently added.

## 4. Required Development Sequence
Development must strictly follow this sequence:

`Database → Backend → Core UI → MCP → Knowledge Processing → LinkedIn → RAG → Testing → Deployment`

Do not alter this sequence without first discussing the architectural implications with the owner and receiving explicit approval.

## 5. Phase and Subphase Execution Rules
Every subphase must follow this 10-step workflow:
1. Read the relevant master specification.
2. Inspect the existing implementation.
3. Identify the exact scope.
4. Implement only the approved scope.
5. Run relevant tests.
6. Update documentation.
7. Report changed files.
8. Report test results.
9. Identify limitations and risks.
10. Wait for owner approval before proceeding.

**Strict Rules:**
- Never silently skip unfinished tasks.
- Never report a test as passed if it was not executed.
- Never mark a phase completed based only on successful code generation.

## 6. Approval Gates
- Every subphase requires an **execution report** and **explicit owner review**.
- Approval outcomes must be one of: **Approve**, **Revise**, or **Block**.
- No subsequent subphase may begin without the required **Approve** outcome.
- Testing, documentation updates, and validation must precede Git commits.

## 7. Documentation Requirements
- All key project documents live in `docs/`:
  - `MASTER_SPECIFICATION.md` — Complete requirements baseline.
  - `PROJECT_GOVERNANCE.md` — Rules, sequence, and gates.
  - `PROJECT_STATUS.md` — Live phase/subphase status, completed/pending work, blockers, and approvals.
  - `DEVELOPMENT_ROADMAP.md` — Full development sequence and phase breakdown.
  - `DECISION_LOG.md` — Record of technical and product decisions and their approval status.
  - `CHANGELOG.md` — Chronological record of project changes.

## 8. Testing Requirements
- Every implementation phase must include relevant verification/tests.
- Test results must be reported accurately, stating exact scope and any failures or skipped items.

## 9. Security Principles
- Never expose credentials, API keys, tokens, or secrets in code, logs, or documentation.
- Keep `.env` files, private credentials, local database backups, and sensitive configurations excluded via `.gitignore`.
- Respect repository visibility (PRIVATE) and never push or modify remote settings without explicit owner instruction.

## 10. Change Management Rules
- Any change to scope, architecture, or development sequence must be proposed to the owner, documented in `docs/DECISION_LOG.md`, and approved before implementation.
