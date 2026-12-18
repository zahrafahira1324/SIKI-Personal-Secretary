import os
from typing import Optional

import httpx
from mcp.server.mcpserver import MCPServer

SIKI_API_BASE = os.getenv("SIKI_API_BASE", "http://127.0.0.1:8000")

mcp = MCPServer("siki-secretary")


@mcp.tool()
def siki_health() -> dict:
    """Check SIKI Backend API and PostgreSQL health."""
    with httpx.Client(timeout=5.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/health")
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_list_projects() -> dict:
    """List all projects registered in SIKI."""
    with httpx.Client(timeout=5.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/api/v1/projects")
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_create_record(
    project_id: str,
    category: str,
    title: str,
    content_md: str,
    classification: str = "internal",
    source_ref: Optional[str] = None,
) -> dict:
    """Create a structured knowledge/activity record in SIKI (trusted create per DEC-002)."""
    payload = {
        "project_id": project_id,
        "category": category,
        "title": title,
        "content_md": content_md,
        "classification": classification,
        "actor_type": "trusted_agent",
        "source_type": "mcp",
        "source_ref": source_ref,
    }
    with httpx.Client(timeout=10.0) as client:
        resp = client.post(f"{SIKI_API_BASE}/api/v1/records", json=payload)
        resp.raise_for_status()
        return resp.json()


if __name__ == "__main__":
    mcp.run()
