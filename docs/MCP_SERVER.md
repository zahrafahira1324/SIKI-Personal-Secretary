# SIKI — MCP Server Documentation (Phase 4.1)

## Overview
- **Entrypoint:** `mcp_server/server.py` (`FastMCP("siki-secretary")`)
- **Backend Target:** `SIKI_API_BASE` (default `http://127.0.0.1:8000`)
- **Governance (`DEC-002`):** Supports trusted `create` operations for structured records; does not expose destructive `delete` or sensitive `update` tools.

## Exposed Tools
| Tool | Description |
| :--- | :--- |
| `siki_health` | Checks SIKI Backend API and PostgreSQL health |
| `siki_list_projects` | Lists all projects in SIKI |
| `siki_create_record` | Creates a structured record (`actor_type="trusted_agent"`, `source_type="mcp"`) |

## Running Locally
```powershell
.\backend\.venv\Scripts\python mcp_server\server.py
```
