import os
import pathlib
from typing import Optional

import httpx
from mcp.server.mcpserver import MCPServer

SIKI_API_BASE = os.getenv("SIKI_API_BASE", "http://127.0.0.1:8000")


def _load_mcp_token() -> str:
    tok = os.getenv("SIKI_MCP_TOKEN", "").strip()
    if tok:
        return tok
    env_path = pathlib.Path(__file__).resolve().parent.parent / ".env"
    if env_path.exists():
        for line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.startswith("SIKI_MCP_TOKEN="):
                return line.split("=", 1)[1].strip()
    return ""


def _headers() -> dict:
    tok = _load_mcp_token()
    return {"X-MCP-Token": tok} if tok else {}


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
        resp = client.get(f"{SIKI_API_BASE}/api/v1/projects", headers=_headers())
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_create_project(
    slug: str,
    name: str,
    description: Optional[str] = None,
    classification: str = "internal",
) -> dict:
    """Create/register a new project in SIKI."""
    payload = {
        "slug": slug,
        "name": name,
        "description": description,
        "classification": classification,
    }
    with httpx.Client(timeout=10.0) as client:
        resp = client.post(f"{SIKI_API_BASE}/api/v1/projects", json=payload, headers=_headers())
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_list_records(
    project_id: Optional[str] = None,
    category: Optional[str] = None,
) -> dict:
    """List records in SIKI, optionally filtered by project_id and/or category."""
    params = {}
    if project_id:
        params["project_id"] = project_id
    if category:
        params["category"] = category
    with httpx.Client(timeout=10.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/api/v1/records", params=params, headers=_headers())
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
    """Create a structured record in SIKI (trusted create per DEC-002).
    Allowed category: requirement, correction, analysis, proposal, decision, implementation, test, issue, pending, summary.
    Allowed classification: public, internal, confidential, secret, personal.
    """
    allowed_categories = {
        "requirement", "correction", "analysis", "proposal", "decision",
        "implementation", "test", "issue", "pending", "summary",
    }
    if category not in allowed_categories:
        return {
            "error": f"Invalid category '{category}'. Allowed: {', '.join(sorted(allowed_categories))}"
        }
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
        resp = client.post(f"{SIKI_API_BASE}/api/v1/records", json=payload, headers=_headers())
        if resp.status_code >= 400:
            return {"error": f"HTTP {resp.status_code}: {resp.text}"}
        return resp.json()


@mcp.tool()
def siki_generate_daily_summary(project_id: str, summary_date: str) -> dict:
    """Generate and save a daily summary (YYYY-MM-DD) for a SIKI project."""
    with httpx.Client(timeout=10.0) as client:
        resp = client.post(
            f"{SIKI_API_BASE}/api/v1/knowledge/daily-summary",
            json={"project_id": project_id, "summary_date": summary_date},
            headers=_headers(),
        )
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_list_daily_summaries(project_id: Optional[str] = None) -> dict:
    """List daily summaries in SIKI."""
    params = {"project_id": project_id} if project_id else {}
    with httpx.Client(timeout=10.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/api/v1/knowledge/daily-summary", params=params, headers=_headers())
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_generate_linkedin_draft(project_id: str, title: str) -> dict:
    """Generate a draft-only LinkedIn post from safe (public/internal) project records."""
    with httpx.Client(timeout=10.0) as client:
        resp = client.post(
            f"{SIKI_API_BASE}/api/v1/linkedin/drafts",
            json={"project_id": project_id, "title": title},
            headers=_headers(),
        )
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_list_linkedin_drafts(project_id: Optional[str] = None) -> dict:
    """List LinkedIn drafts in SIKI."""
    params = {"project_id": project_id} if project_id else {}
    with httpx.Client(timeout=10.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/api/v1/linkedin/drafts", params=params, headers=_headers())
        resp.raise_for_status()
        return resp.json()


@mcp.tool()
def siki_search(
    q: str,
    project_id: Optional[str] = None,
    include_sensitive: bool = False,
) -> dict:
    """Search SIKI records by keyword."""
    params: dict = {"q": q, "include_sensitive": include_sensitive}
    if project_id:
        params["project_id"] = project_id
    with httpx.Client(timeout=10.0) as client:
        resp = client.get(f"{SIKI_API_BASE}/api/v1/search", params=params, headers=_headers())
        resp.raise_for_status()
        return resp.json()


if __name__ == "__main__":
    mcp.run()
