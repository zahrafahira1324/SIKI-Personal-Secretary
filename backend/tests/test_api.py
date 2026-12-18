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
