import uuid

from fastapi.testclient import TestClient

from app.auth import create_access_token
from app.config import settings
from app.db import SessionLocal
from app.main import app
from sqlalchemy import text

client = TestClient(app)


def _get_user_token(username: str) -> tuple[str, str]:
    with SessionLocal() as db:
        row = db.execute(
            text("SELECT id, username FROM users WHERE username = :u LIMIT 1"),
            {"u": username},
        ).mappings().first()
    assert row is not None, f"User {username} not found"
    return str(row["id"]), create_access_token(str(row["id"]), row["username"])


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_unauthenticated_blocked():
    for path in ["/api/v1/projects", "/api/v1/records", "/api/v1/itinerary", "/api/v1/knowledge/daily-summary", "/api/v1/linkedin/drafts", "/api/v1/search?q=SIKI"]:
        r = client.get(path)
        assert r.status_code == 401, f"Expected 401 for {path}, got {r.status_code}"


def test_invalid_jwt_rejected():
    r = client.get("/api/v1/projects", headers={"Authorization": "Bearer not-a-real-jwt"})
    assert r.status_code == 401


def test_invalid_mcp_token_rejected():
    r = client.get("/api/v1/projects", headers={"X-MCP-Token": "wrong-token"})
    assert r.status_code == 401


def test_spoofed_x_user_id_ignored_without_auth():
    r = client.get("/api/v1/projects", headers={"X-User-Id": "331bfea7-8fa7-4be4-a187-1ad4ca5b37ce"})
    assert r.status_code == 401


def test_authenticated_reads():
    _, token = _get_user_token("Fakhirah")
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200
    assert client.get("/api/v1/projects", headers=headers).status_code == 200
    assert client.get("/api/v1/records", headers=headers).status_code == 200
    assert client.get("/api/v1/knowledge/daily-summary", headers=headers).status_code == 200
    assert client.get("/api/v1/linkedin/drafts", headers=headers).status_code == 200
    assert client.get("/api/v1/search?q=SIKI", headers=headers).status_code == 200
    assert client.get("/api/v1/itinerary", headers=headers).status_code == 200
    assert client.post("/api/v1/knowledge/standup", json={}, headers=headers).status_code == 200
    assert client.post("/api/v1/chat", json={"message": "workflow n8n"}, headers=headers).status_code == 200


def test_mcp_token_can_read_but_cannot_delete():
    headers = {"X-MCP-Token": settings.siki_mcp_token}
    r = client.get("/api/v1/projects", headers=headers)
    assert r.status_code == 200
    assert len(r.json()["items"]) >= 1
    # Destructive delete requires owner JWT, never MCP service token
    pid = r.json()["items"][0]["id"]
    d = client.delete(f"/api/v1/projects/{pid}", headers=headers)
    assert d.status_code == 401


def test_cross_user_isolation():
    _, owner_token = _get_user_token("Fakhirah")
    _, other_token = _get_user_token("janedoe")

    owner_projects = client.get("/api/v1/projects", headers={"Authorization": f"Bearer {owner_token}"}).json()["items"]
    other_projects = client.get("/api/v1/projects", headers={"Authorization": f"Bearer {other_token}"}).json()["items"]

    owner_ids = {p["id"] for p in owner_projects}
    other_ids = {p["id"] for p in other_projects}
    assert owner_ids.isdisjoint(other_ids), "Cross-user project leak detected!"

    if owner_ids:
        target = next(iter(owner_ids))
        r = client.delete(f"/api/v1/projects/{target}", headers={"Authorization": f"Bearer {other_token}"})
        assert r.status_code == 404
        r2 = client.put(f"/api/v1/projects/{target}/links", json={"context_links": []}, headers={"Authorization": f"Bearer {other_token}"})
        assert r2.status_code == 404


def test_r4_endpoints():
    _, token = _get_user_token("Fakhirah")
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/api/v1/reminders", headers=headers).status_code == 200
    assert client.get("/api/v1/packing", headers=headers).status_code == 200
    assert client.get("/api/v1/preferences", headers=headers).status_code == 200
    assert client.get("/api/v1/decisions", headers=headers).status_code == 200
    assert client.get("/api/v1/audit-logs", headers=headers).status_code == 200
    assert client.get("/api/v1/issues", headers=headers).status_code == 200


def test_r5_registry():
    _, token = _get_user_token("Fakhirah")
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/api/v1/automations", headers=headers).status_code == 200
    assert client.get("/api/v1/integrations", headers=headers).status_code == 200


def test_r6_ai_status_and_fallback():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}
    st = client.get("/api/v1/ai/status", headers=headers)
    assert st.status_code == 200
    body = st.json()
    assert "ollama_available" in body
    assert body["fallback_mode"] == "keyword_search"

    chat = client.post("/api/v1/chat", headers=headers, json={"message": "hello siki", "mascot_name": "Siki", "personality": "Cheerful"})
    assert chat.status_code == 200
    assert "reply" in chat.json()
