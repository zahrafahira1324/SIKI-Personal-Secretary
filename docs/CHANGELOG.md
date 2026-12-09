# SIKI Changelog

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-12-02 / 2026-12-03
### Added
- Completed Phase 0.2 read-only Environment Audit and created `docs/ENVIRONMENT_AUDIT.md`.
- Completed Phase 0.2 Targeted Verification (Python/Node exit codes, PostgreSQL/Adminer Docker network & volume inspection, RAM usage, Docker container inventory) and appended findings to `docs/ENVIRONMENT_AUDIT.md`.
- Recorded `DEC-003` (Dedicated, isolated PostgreSQL Docker instance for SIKI) as Approved in `docs/DECISION_LOG.md`.
- Updated `docs/PROJECT_STATUS.md` with Phase 0.2 completion status.

## [0.1.0] - 2026-12-02
### Added
- Initialized project governance (`docs/PROJECT_GOVERNANCE.md`).
- Added development roadmap (`docs/DEVELOPMENT_ROADMAP.md`).
- Added master specification placeholder (`docs/MASTER_SPECIFICATION.md`).
- Added project status tracker (`docs/PROJECT_STATUS.md`), decision log (`docs/DECISION_LOG.md`), and `README.md`.
- Added `.gitignore` covering secrets, Python virtual environments, Node dependencies, build artifacts, local database backups, logs, and temporary files.
- Refined `.gitignore` database rules to exclude backup/dump files (`*backup*.sql`, `*dump*.sql`, `*.sql.gz`, `*.sql.zip`, `*.dump`, `*.bak`, `*.sqlite*`, `*.db`, `backups/`, `pgdata/`) while allowing legitimate SQL schemas and migration scripts to be tracked.
