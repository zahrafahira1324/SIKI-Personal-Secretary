# A2 — Backup and Recovery Audit

> **Audit Date:** 2026-12-21  
> **Mode:** Read-Only Readiness Assessment (no backups created or modified)

## Readiness Classification
**`No backup capability`** *(procedure is documented in `docs/DEPLOYMENT.md`, but no `backups/` directory, no backup file, no script/schedule, and no verified restore test exist yet).*

## Evidence Summary
- **Docker Volume Persistence:** Verified — `siki_pgdata` (`Driver=local`, dedicated isolated volume per `DEC-003`).
- **Backup Directory (`backups/`):** Not present (`No backups/ directory`).
- **Backup Scripts / Schedules:** None found in repository.
- **Restore Test Evidence:** None.

## Findings

| Finding ID | Category | Severity | Evidence | Affected Files / Resources | Potential Impact | Recommended Remediation | Dependencies & Risks | Confidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BKP-01 | Missing Backups | **High** | `Test-Path backups` returned `False`; no `.sql`/`.dump` backups exist | `backups/`, `siki_pgdata` | Accidental volume deletion or bad migration would cause permanent loss of SIKI data | Add `scripts/backup_db.ps1` and `scripts/restore_db.ps1` writing timestamped dumps to gitignored `backups/` and run an initial restore verification into a temporary DB | Must never commit backups to Git (`.gitignore` already excludes `backups/` and `*backup*.sql`) | High |
| BKP-02 | Browser-Only State | **Medium** | `siki_mascot_prefs`, `siki_packing_list`, `siki_pet_stats`, and `siki_pet_reminders` live only in browser `localStorage` | `frontend/src/` | Clearing browser data erases reminders, packing lists, and pet progress; not covered by `pg_dump` | Move persistent user data (`reminders`, `packing_list`, `mascot_prefs`) into PostgreSQL tables in a later phase | Requires new DB migration | High |

## Proposed Backup & Restore Procedure (For Future Approval)
1. **Backup:** `docker exec siki-postgres pg_dump -U <SIKI_DB_USER> -Fc <SIKI_DB_NAME> > backups/siki_YYYYMMDD_HHMM.dump`
2. **Restore Test:** Restore into a temporary test database (`siki_restore_test`), verify row counts across all 9 tables, then drop the temp DB.
3. **Schedule:** Run weekly (or before any schema migration) via Windows Task Scheduler.
