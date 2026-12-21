# SIKI — Deployment & Operations Guide (Phase 9.1)

## 1. Local Development Mode
1. **Database:**
   ```powershell
   docker compose up -d
   ```
2. **Backend API (Port `8000`):**
   ```powershell
   $env:PYTHONPATH = "backend"
   .\backend\.venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
3. **Frontend Core UI (Port `3001`):**
   ```powershell
   cd frontend
   npm run dev
   ```
4. **MCP Server:**
   ```powershell
   .\backend\.venv\Scripts\python mcp_server\server.py
   ```

## 2. Containerization Files
- `backend/Dockerfile` — FastAPI production image (port `8000`)
- `frontend/Dockerfile` — Next.js production image (port `3001`)

## 3. Database Backup & Restore (`siki-postgres`)
Use the Phase R0 scripts (backups are timestamped and stored in gitignored `backups/`):
```powershell
# Create a new timestamped backup (never overwrites existing dumps)
powershell -ExecutionPolicy Bypass -File scripts\backup_db.ps1

# Verify restore safely into an isolated temporary DB (never overwrites siki_db)
powershell -ExecutionPolicy Bypass -File scripts\restore_db.ps1 -DumpFile backups\siki_YYYYMMDD_HHMMSS.dump
```
