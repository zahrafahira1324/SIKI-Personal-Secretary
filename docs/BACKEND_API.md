# SIKI — Backend API Documentation (Phase 2.1)

## Overview
- **Framework:** FastAPI (`backend/app/main.py`)
- **Database:** Isolated PostgreSQL 17 (`siki-postgres` on port `5435`) via SQLAlchemy + `psycopg`
- **Default Local Port:** `8000` (Swagger UI: `http://localhost:8000/docs`)

## Running Locally
```powershell
# 1. Start dedicated PostgreSQL
docker compose up -d

# 2. Run FastAPI server
$env:PYTHONPATH = "backend"
.\backend\.venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## Endpoints (Phase 2.1)
| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check & PostgreSQL connection status |
| `GET` | `/api/v1/projects` | List all projects |
| `POST` | `/api/v1/projects` | Create a new project (`slug`, `name`, `description`, `classification`) |
| `GET` | `/api/v1/records` | List records (optional filters: `project_id`, `category`) |
| `POST` | `/api/v1/records` | Create a new record (`project_id`, `category`, `title`, `content_md`, `classification`, `actor_type`) |
