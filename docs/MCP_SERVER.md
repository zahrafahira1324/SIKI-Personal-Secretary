# SIKI — MCP Server Documentation

## Overview
- **Entrypoint:** `mcp_server/server.py` (`MCPServer("siki-secretary")`)
- **Backend Target:** `SIKI_API_BASE` (default `http://127.0.0.1:8000`)
- **Governance (`DEC-002`):** Supports trusted `create` and `read` operations; does not expose destructive `delete` tools.

## Exposed Tools (10 Tools)
| Tool | Description |
| :--- | :--- |
| `siki_health` | Checks SIKI Backend API and PostgreSQL health |
| `siki_list_projects` | Lists all projects in SIKI |
| `siki_create_project` | Creates/registers a new project (`slug`, `name`, `description`, `classification`) |
| `siki_list_records` | Lists records (optional `project_id`, `category`) |
| `siki_create_record` | Creates a structured record (`actor_type="trusted_agent"`, `source_type="mcp"`) |
| `siki_generate_daily_summary` | Generates & saves a daily summary (`YYYY-MM-DD`) |
| `siki_list_daily_summaries` | Lists daily summaries |
| `siki_generate_linkedin_draft` | Generates a draft-only LinkedIn post (`DEC-004`) |
| `siki_list_linkedin_drafts` | Lists LinkedIn drafts |
| `siki_search` | Searches SIKI records by keyword |
