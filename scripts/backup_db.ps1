# SIKI — Non-Overwriting Timestamped PostgreSQL Backup Script (Phase R0)
param(
    [string]$Container = "siki-postgres",
    [string]$DbUser = "siki_user",
    [string]$DbName = "siki_db",
    [string]$BackupDir = "backups"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outFile = Join-Path $BackupDir "siki_$timestamp.dump"

if (Test-Path $outFile) {
    $suffix = [guid]::NewGuid().ToString("N").Substring(0, 6)
    $outFile = Join-Path $BackupDir "siki_${timestamp}_${suffix}.dump"
}

Write-Host "Creating timestamped backup: $outFile"
$cmd = "docker exec $Container pg_dump -U $DbUser -d $DbName -Fc"
# Write binary dump safely via cmd /c redirection so PowerShell 5.1 does not corrupt bytes
cmd /c "$cmd > `"$outFile`""
if ($LASTEXITCODE -ne 0) {
    throw "pg_dump failed with exit code $LASTEXITCODE"
}

$item = Get-Item $outFile
if ($item.Length -le 0) {
    throw "Backup file is empty: $outFile"
}

Write-Host "Backup completed successfully: $($item.FullName) ($($item.Length) bytes)"
