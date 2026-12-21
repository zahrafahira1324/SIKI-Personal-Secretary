# SIKI — Isolated Temporary Restore Verification Script (Phase R0)
# SAFETY: Strictly forbids overwriting primary database (siki_db).
param(
    [Parameter(Mandatory = $true)]
    [string]$DumpFile,
    [string]$Container = "siki-postgres",
    [string]$DbUser = "siki_user",
    [string]$SourceDb = "siki_db",
    [string]$TempDb = "siki_restore_test",
    [switch]$KeepTempDb
)

$ErrorActionPreference = "Stop"

if ($TempDb -eq $SourceDb -or $TempDb -eq "siki_db" -or $TempDb -eq "postgres") {
    throw "SAFETY BLOCK: Refusing to restore into protected database '$TempDb'."
}

if (-not (Test-Path $DumpFile)) {
    throw "Dump file not found: $DumpFile"
}

Write-Host "Verifying dump archive contents (pg_restore --list)..."
$resolved = (Resolve-Path $DumpFile).Path
cmd /c "docker exec -i $Container pg_restore --list < `"$resolved`" > NUL"
if ($LASTEXITCODE -ne 0) {
    throw "Dump archive integrity check failed."
}

Write-Host "Recreating isolated temp database: $TempDb"
docker exec $Container psql -U $DbUser -d postgres -c "DROP DATABASE IF EXISTS $TempDb;" | Out-Null
docker exec $Container psql -U $DbUser -d postgres -c "CREATE DATABASE $TempDb;" | Out-Null

Write-Host "Restoring into isolated database '$TempDb'..."
cmd /c "docker exec -i $Container pg_restore -U $DbUser -d $TempDb --no-owner --no-acl < `"$resolved`""
if ($LASTEXITCODE -ne 0) {
    throw "pg_restore into '$TempDb' failed with exit code $LASTEXITCODE"
}

Write-Host "Comparing row counts across tables ($SourceDb vs $TempDb)..."
$tables = docker exec $Container psql -U $DbUser -d $SourceDb -t -A -c "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename;"
$mismatch = $false

foreach ($t in ($tables -split "`r?`n" | Where-Object { $_ -ne "" })) {
    $srcCount = (docker exec $Container psql -U $DbUser -d $SourceDb -t -A -c "SELECT COUNT(*) FROM public.$t;").Trim()
    $tmpCount = (docker exec $Container psql -U $DbUser -d $TempDb -t -A -c "SELECT COUNT(*) FROM public.$t;").Trim()
    $status = if ($srcCount -eq $tmpCount) { "MATCH" } else { "MISMATCH"; $mismatch = $true }
    Write-Host ("  {0,-20} source={1,-5} restored={2,-5} [{3}]" -f $t, $srcCount, $tmpCount, $status)
}

if (-not $KeepTempDb) {
    Write-Host "Dropping temporary database '$TempDb'..."
    docker exec $Container psql -U $DbUser -d postgres -c "DROP DATABASE IF EXISTS $TempDb;" | Out-Null
}

if ($mismatch) {
    throw "Row count mismatch detected during isolated restore verification!"
}

Write-Host "SUCCESS: Isolated restore verification PASSED for all tables."
