from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_list_projects():
    r = client.get("/api/v1/projects")
    assert r.status_code == 200
    assert "items" in r.json()


def test_list_records():
    r = client.get("/api/v1/records")
    assert r.status_code == 200
    assert "items" in r.json()


def test_list_daily_summaries():
    r = client.get("/api/v1/knowledge/daily-summary")
    assert r.status_code == 200
    assert "items" in r.json()


def test_list_linkedin_drafts():
    r = client.get("/api/v1/linkedin/drafts")
    assert r.status_code == 200
    assert "items" in r.json()


def test_search():
    r = client.get("/api/v1/search?q=SIKI")
    assert r.status_code == 200
    assert "items" in r.json()


def test_standup_report():
    r = client.post("/api/v1/knowledge/standup", json={})
    assert r.status_code == 200
    assert "report_text" in r.json()


def test_smart_chat():
    r = client.post("/api/v1/chat", json={"message": "workflow n8n", "mascot_name": "Siki", "personality": "Genius"})
    assert r.status_code == 200
    assert "reply" in r.json()


def test_list_itinerary():
    r = client.get("/api/v1/itinerary")
    assert r.status_code == 200
    assert "items" in r.json()
