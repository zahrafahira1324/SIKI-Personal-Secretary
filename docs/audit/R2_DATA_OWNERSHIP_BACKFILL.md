# R2 — Data Ownership Verification & Backfill Record

> **Date:** 2026-12-21  
> **Pre-Backfill Backup:** `backups/siki_20261221_105447.dump` (`23273 bytes`)

## 1. Primary Owner Account Verification
- **Primary Owner Username:** `Fakhirah`
- **Primary Owner UUID:** `331bfea7-8fa7-4be4-a187-1ad4ca5b37ce`
- **Other Accounts (Test/Demo, unchanged):** `janedoe`, `Jane`, `dnp`

## 2. Legacy Rows Verified Before Backfill
| Table | Legacy Row(s) with `owner_id IS NULL` | Assigned Owner |
| :--- | :--- | :--- |
| `projects` | `09ece4ec-39aa-4da4-aeef-1de26021a3f6` (`webform-quotation`) | `Fakhirah` (`331bfea7-8fa7-4be4-a187-1ad4ca5b37ce`) |
| `itineraries` | 0 rows (new `owner_id` column added) | N/A |

## 3. Rollback SQL (If Reversal Needed)
```sql
UPDATE projects SET owner_id = NULL WHERE id = '09ece4ec-39aa-4da4-aeef-1de26021a3f6' AND owner_id = '331bfea7-8fa7-4be4-a187-1ad4ca5b37ce';
ALTER TABLE itineraries DROP COLUMN IF EXISTS owner_id;
```
Or restore `backups/siki_20261221_105447.dump` into an isolated database first via `scripts/restore_db.ps1`.
