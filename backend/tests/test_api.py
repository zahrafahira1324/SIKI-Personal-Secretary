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


def test_e1_daily_secretary():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    t = client.post("/api/v1/tasks", headers=headers, json={"title": "E1 Test Task", "priority": "high"})
    assert t.status_code == 201
    tid = t.json()["id"]

    u = client.put(f"/api/v1/tasks/{tid}", headers=headers, json={"status": "done"})
    assert u.status_code == 200
    assert u.json()["status"] == "done"

    b = client.get("/api/v1/daily/briefing", headers=headers)
    assert b.status_code == 200
    assert "open_tasks" in b.json()

    w = client.get("/api/v1/daily/weekly-review", headers=headers)
    assert w.status_code == 200
    assert "completed_tasks_7d" in w.json()

    assert client.delete(f"/api/v1/tasks/{tid}", headers=headers).status_code == 200


def test_e6a_approval_foundation():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users ORDER BY created_at ASC LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}
    mcp_headers = {"X-MCP-Token": settings.siki_mcp_token}

    p = client.post(
        "/api/v1/proposals",
        headers=mcp_headers,
        json={"agent_name": "mcp-test", "action_type": "task.create", "title": "Proposed Task"},
    )
    assert p.status_code == 201
    pid = p.json()["id"]

    # Agent cannot self-approve
    assert client.post(f"/api/v1/proposals/{pid}/approve", headers=mcp_headers).status_code == 401

    # Owner approves
    ap = client.post(f"/api/v1/proposals/{pid}/approve", headers=headers, json={"reason": "LGTM"})
    assert ap.status_code == 200
    assert ap.json()["status"] == "approved"


def test_e5_live_ai_and_citations():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    st = client.get("/api/v1/ai/status", headers=headers)
    assert st.status_code == 200
    assert st.json()["fallback_mode"] == "keyword_search"

    chat = client.post("/api/v1/chat", headers=headers, json={"message": "catatan project", "mascot_name": "Siki", "personality": "Cheerful"})
    assert chat.status_code == 200
    assert "reply" in chat.json()


def test_e2_universal_inbox():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    c1 = client.post("/api/v1/inbox", headers=headers, json={"raw_content": "E2 quick capture item"})
    assert c1.status_code == 201
    iid = c1.json()["id"]

    c2 = client.post("/api/v1/inbox", headers=headers, json={"raw_content": "E2 quick capture item"})
    assert c2.status_code == 201
    assert c2.json()["duplicate_detected"] is True

    pr = client.post(f"/api/v1/inbox/{iid}/promote", headers=headers, json={"target": "task"})
    assert pr.status_code == 200
    assert pr.json()["status"] == "promoted"

    assert client.delete(f"/api/v1/inbox/{iid}", headers=headers).status_code == 200
    assert client.delete(f"/api/v1/inbox/{c2.json()['id']}", headers=headers).status_code == 200


def test_e3_memory_rollups():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    s = client.post("/api/v1/sessions", headers=headers, json={"summary": "E3 focus session"})
    assert s.status_code == 201
    m = client.get("/api/v1/memory/summary?period=weekly", headers=headers)
    assert m.status_code == 200
    assert m.json()["period"] == "weekly"


def test_e4_knowledge_links():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    s_id = str(uuid.uuid4())
    t_id = str(uuid.uuid4())
    lnk = client.post(
        "/api/v1/knowledge/links",
        headers=headers,
        json={"source_type": "record", "source_id": s_id, "target_type": "project", "target_id": t_id, "relation_type": "supports"},
    )
    assert lnk.status_code == 201
    lid = lnk.json()["id"]

    lst = client.get(f"/api/v1/knowledge/links?source_id={s_id}", headers=headers)
    assert lst.status_code == 200
    assert len(lst.json()["items"]) == 1
    assert client.delete(f"/api/v1/knowledge/links/{lid}", headers=headers).status_code == 200


def test_e6b_agents_registry():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    ag = client.post("/api/v1/agents", headers=headers, json={"name": "claude-helper", "scopes": ["read", "propose"]})
    assert ag.status_code == 201
    assert ag.json()["token"].startswith("siki_ag_")
    aid = ag.json()["id"]

    lst = client.get("/api/v1/agents", headers=headers)
    assert lst.status_code == 200
    assert any(a["id"] == aid for a in lst.json()["items"])

    rev = client.delete(f"/api/v1/agents/{aid}", headers=headers)
    assert rev.status_code == 200
    assert rev.json()["status"] == "revoked"


def test_e7_career_growth():
    with SessionLocal() as db:
        row = db.execute(text("SELECT id, username FROM users LIMIT 1")).mappings().first()
    assert row is not None
    token = create_access_token(str(row["id"]), row["username"])
    headers = {"Authorization": f"Bearer {token}"}

    ach = client.post("/api/v1/achievements", headers=headers, json={"title": "Shipped SIKI 2.0", "impact_md": "Completed E0-E7"})
    assert ach.status_code == 201
    aid = ach.json()["id"]

    sk = client.post("/api/v1/skills", headers=headers, json={"name": "FastAPI", "category": "backend", "level": "advanced"})
    assert sk.status_code == 201

    ins = client.get("/api/v1/insights/monthly", headers=headers)
    assert ins.status_code == 200
    assert "achievements_30d" in ins.json()

    assert client.delete(f"/api/v1/achievements/{aid}", headers=headers).status_code == 200
