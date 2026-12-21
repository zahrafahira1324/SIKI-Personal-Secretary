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
| `GET` | `/api/v1/projects` | List all projects (includes `context_links`) |
| `POST` | `/api/v1/projects` | Create a new project (`slug`, `name`, `description`, `classification`, `context_links`) |
| `PUT` | `/api/v1/projects/{project_id}/links` | Update quick links (Strata / n8n / GitHub / Staging) |
| `DELETE` | `/api/v1/projects/{project_id}` | Delete a project |
| `GET` | `/api/v1/records` | List records (includes `content_md`, `actor_type`; filters: `project_id`, `category`) |
| `POST` | `/api/v1/records` | Create a new record |
| `PUT` | `/api/v1/records/{record_id}` | Update a record |
| `DELETE` | `/api/v1/records/{record_id}` | Delete a record |
| `POST` | `/api/v1/knowledge/standup` | Generate copy-ready Daily Standup / Update report (WIB) |
| `POST` | `/api/v1/knowledge/daily-summary` | Generate Daily Summary |
| `GET` | `/api/v1/knowledge/daily-summary` | List Daily Summaries |
| `POST` | `/api/v1/linkedin/drafts` | Generate draft-only LinkedIn post (`DEC-004`) |
| `GET` | `/api/v1/linkedin/drafts` | List LinkedIn drafts |
| `GET` | `/api/v1/search` | Search records (`title` & `content_md`) |
| `POST` | `/api/v1/chat` | Smart Mascot Chatbot (returns `content_md` snippets + WIB time) |
| `POST` | `/api/v1/auth/register` | Register a new user |
| `POST` | `/api/v1/auth/login` | Login user |
| `GET` | `/api/v1/itinerary` | List travel itinerary items (filter: `trip_name`) |
| `POST` | `/api/v1/itinerary` | Add travel itinerary item |
| `PUT` | `/api/v1/itinerary/{item_id}` | Update itinerary item / toggle `done` |
| `DELETE` | `/api/v1/itinerary/{item_id}` | Delete itinerary item |
