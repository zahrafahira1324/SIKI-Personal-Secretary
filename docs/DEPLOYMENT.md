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
```powershell
# Backup (saved to gitignored backups/ folder)
mkdir -Force backups
docker exec siki-postgres pg_dump -U siki_user siki_db > backups/siki_backup.sql
```
