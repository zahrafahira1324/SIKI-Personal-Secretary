# R0 — Backup & Isolated Restore Verification Report

> **Verification Date:** 2026-12-21  
> **Phase:** `R0 — Backup & Safety Net`  
> **Result:** **PASSED** (`Backup and restore verified`)  
> **Security Note:** No database passwords or sensitive row values are included in this report.

## 1. Dual Non-Overwriting Backup Test
Executed `scripts/backup_db.ps1` twice (2 seconds apart):

| File (`backups/`, gitignored) | Size (bytes) | Overwrote Prior Backup? |
| :--- | :--- | :--- |
| `backups/siki_20261221_104909.dump` | `23273` | No |
| `backups/siki_20261221_104912.dump` | `23273` | No |

## 2. Isolated Restore Verification Test
- **Script:** `scripts/restore_db.ps1 -DumpFile backups\siki_20261221_104912.dump`
- **Target Database:** `siki_restore_test` (isolated temporary DB; primary `siki_db` untouched)
- **Archive Integrity (`pg_restore --list`):** Passed
- **Cleanup:** `siki_restore_test` dropped after verification

| Table (`public.*`) | `siki_db` (Source) | `siki_restore_test` (Restored) | Result |
| :--- | :---: | :---: | :---: |
| `audit_logs` | 0 | 0 | **MATCH** |
| `daily_summaries` | 0 | 0 | **MATCH** |
| `decisions` | 0 | 0 | **MATCH** |
| `issues` | 0 | 0 | **MATCH** |
| `itineraries` | 0 | 0 | **MATCH** |
| `linkedin_drafts` | 0 | 0 | **MATCH** |
| `projects` | 1 | 1 | **MATCH** |
| `records` | 4 | 4 | **MATCH** |
| `users` | 4 | 4 | **MATCH** |

## 3. Acceptance Criteria
- Timestamped backup without overwriting prior files: **Passed**
- Restore test performed strictly on isolated temporary database: **Passed**
- Primary database `siki_db` untouched: **Passed**
- All 9 table row counts matched identically: **Passed**
- Backup files excluded from Git via `.gitignore`: **Passed**
