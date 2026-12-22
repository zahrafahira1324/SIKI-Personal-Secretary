import hashlib
import json
import logging
import secrets
from datetime import date, datetime, timedelta, timezone
from typing import Optional
from uuid import UUID

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text

from app.auth import create_access_token, get_actor, get_current_user, write_audit_log
from app.config import settings
from app.db import SessionLocal, check_db_connection
from app.knowledge import generate_daily_summary
from app.linkedin import generate_linkedin_draft
from app.rag import search_records
from app.ai_client import check_ollama_status, generate_chat_reply

logger = logging.getLogger("siki.api")
WIB = timezone(timedelta(hours=7))

ALLOWED_RECORD_UPDATE_FIELDS = {"category", "title", "content_md", "classification"}
ALLOWED_ITINERARY_UPDATE_FIELDS = {
    "status", "day_number", "time_slot", "activity", "location", "category", "notes", "budget"
}

app = FastAPI(title="SIKI Backend API", version="0.3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-MCP-Token"],
)


def _format_wib(dt: Optional[datetime]) -> str:
    if not dt:
        return "-"
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(WIB).strftime("%d %b %Y %H:%M WIB")


def _extract_snippet(content: str, query: str) -> str:
    if not content:
        return ""
    q_lower = query.lower()
    for raw_line in content.splitlines():
        line = raw_line.strip().lstrip("-*# ").strip()
        if line and q_lower in line.lower():
            return line[:180] + ("…" if len(line) > 180 else "")
    first = next((l.strip().lstrip("-*# ").strip() for l in content.splitlines() if l.strip()), "")
    return first[:160] + ("…" if len(first) > 160 else "")


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    s = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), s.encode("utf-8"), 100_000)
    return f"{s}${dk.hex()}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        s, _ = stored.split("$", 1)
        return secrets.compare_digest(_hash_password(password, s), stored)
    except ValueError:
        return False


def _assert_project_owner(db, project_id: UUID, owner_id: UUID) -> dict:
    row = db.execute(
        text("SELECT id, name, owner_id FROM projects WHERE id = :pid"),
        {"pid": project_id},
    ).mappings().first()
    if not row or row["owner_id"] != owner_id:
        raise HTTPException(status_code=404, detail="Project tidak ditemukan")
    return dict(row)


class ContextLink(BaseModel):
    label: str
    url: str


class ProjectCreate(BaseModel):
    slug: str
    name: str
    description: Optional[str] = None
    classification: str = "internal"
    context_links: list[ContextLink] = []


class ProjectLinksUpdate(BaseModel):
    context_links: list[ContextLink]


class RecordCreate(BaseModel):
    project_id: UUID
    category: str
    title: str
    content_md: str
    classification: str = "internal"
    actor_type: str = "owner"
    source_type: str = "manual"
    source_ref: Optional[str] = None
    idempotency_key: Optional[str] = None


class RecordUpdate(BaseModel):
    category: Optional[str] = None
    title: Optional[str] = None
    content_md: Optional[str] = None
    classification: Optional[str] = None


class DailySummaryRequest(BaseModel):
    project_id: UUID
    summary_date: date


class StandupRequest(BaseModel):
    project_id: Optional[UUID] = None
    summary_date: Optional[date] = None


class LinkedInDraftRequest(BaseModel):
    project_id: UUID
    title: str


class ChatRequest(BaseModel):
    message: str
    mascot_name: str = "Siki"
    personality: str = "Cheerful"


class RegisterRequest(BaseModel):
    username: str
    email: Optional[str] = None
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


class ItineraryCreate(BaseModel):
    trip_name: str
    day_number: int = 1
    time_slot: str = ""
    activity: str
    location: str = ""
    category: str = "wisata"
    notes: str = ""
    budget: float = 0


class ItineraryUpdate(BaseModel):
    status: Optional[str] = None
    day_number: Optional[int] = None
    time_slot: Optional[str] = None
    activity: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None
    notes: Optional[str] = None
    budget: Optional[float] = None


@app.get("/health")
def health():
    try:
        db_ok = check_db_connection()
        return {"status": "ok", "database": "connected" if db_ok else "error"}
    except Exception:
        logger.exception("Health check database failure")
        raise HTTPException(status_code=503, detail="Database unavailable")


# ---------------- Auth ----------------
@app.post("/api/v1/auth/register", status_code=201)
def register(payload: RegisterRequest):
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password minimal 6 karakter")
    email_val = (payload.email or "").strip() or f"{payload.username.strip().lower()}@local.siki"
    pw_hash = _hash_password(payload.password)
    with SessionLocal() as db:
        existing = db.execute(
            text("SELECT id FROM users WHERE username = :u OR email = :e"),
            {"u": payload.username, "e": email_val},
        ).first()
        if existing:
            raise HTTPException(status_code=409, detail="Username atau email sudah terdaftar")
        row = db.execute(
            text(
                "INSERT INTO users (username, email, password_hash) "
                "VALUES (:u, :e, :p) RETURNING id, username, email, created_at"
            ),
            {"u": payload.username, "e": email_val, "p": pw_hash},
        ).mappings().first()
        write_audit_log(db, "owner", "user.register", "users", row["id"], {"username": row["username"]})
        db.commit()
        token = create_access_token(str(row["id"]), row["username"])
        return {"user": {"id": str(row["id"]), "username": row["username"], "email": row["email"]}, "token": token}


@app.post("/api/v1/auth/login")
def login(payload: LoginRequest):
    with SessionLocal() as db:
        row = db.execute(
            text("SELECT id, username, email, password_hash FROM users WHERE LOWER(username) = LOWER(:u) OR LOWER(email) = LOWER(:u)"),
            {"u": payload.username.strip()},
        ).mappings().first()
        if not row or not _verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Username atau password salah")
        token = create_access_token(str(row["id"]), row["username"])
        return {
            "user": {"id": str(row["id"]), "username": row["username"], "email": row["email"]},
            "token": token,
        }


@app.get("/api/v1/auth/me")
def me(current_user: dict = Depends(get_current_user)):
    return {"id": str(current_user["id"]), "username": current_user["username"]}


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str


class ForgotPasswordRequest(BaseModel):
    username: str
    new_password: str


@app.post("/api/v1/auth/change-password")
def change_password(payload: ChangePasswordRequest, current_user: dict = Depends(get_current_user)):
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password baru minimal 6 karakter")
    with SessionLocal() as db:
        row = db.execute(text("SELECT password_hash FROM users WHERE id = :uid"), {"uid": current_user["id"]}).mappings().first()
        if not row or not _verify_password(payload.old_password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Password lama salah")
        db.execute(
            text("UPDATE users SET password_hash = :h WHERE id = :uid"),
            {"h": _hash_password(payload.new_password), "uid": current_user["id"]},
        )
        write_audit_log(db, "owner", "user.change_password", "users", current_user["id"])
        db.commit()
    return {"status": "password_updated"}


@app.post("/api/v1/auth/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password baru minimal 6 karakter")
    with SessionLocal() as db:
        row = db.execute(
            text("SELECT id FROM users WHERE LOWER(username) = LOWER(:u) OR LOWER(email) = LOWER(:u) LIMIT 1"),
            {"u": payload.username.strip()},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="User tidak ditemukan")
        db.execute(
            text("UPDATE users SET password_hash = :h WHERE id = :uid"),
            {"h": _hash_password(payload.new_password), "uid": row["id"]},
        )
        write_audit_log(db, "owner", "user.forgot_password", "users", row["id"])
        db.commit()
    return {"status": "password_reset"}


# ---------------- Projects ----------------
@app.get("/api/v1/projects")
def list_projects(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text(
                "SELECT id, slug, name, description, status, classification, context_links, created_at "
                "FROM projects WHERE owner_id = :uid ORDER BY created_at DESC"
            ),
            {"uid": actor["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/projects", status_code=201)
def create_project(payload: ProjectCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        existing = db.execute(text("SELECT id FROM projects WHERE slug = :slug"), {"slug": payload.slug}).first()
        if existing:
            raise HTTPException(status_code=409, detail=f"Slug '{payload.slug}' sudah digunakan")
        row = db.execute(
            text(
                "INSERT INTO projects (slug, name, description, classification, owner_id, context_links) "
                "VALUES (:slug, :name, :description, :classification, :owner_id, CAST(:context_links AS jsonb)) "
                "RETURNING id, slug, name, description, status, classification, context_links, created_at"
            ),
            {
                "slug": payload.slug,
                "name": payload.name,
                "description": payload.description,
                "classification": payload.classification,
                "owner_id": actor["id"],
                "context_links": json.dumps([l.model_dump() for l in payload.context_links]),
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "project.create", "projects", row["id"], {"slug": row["slug"]})
        db.commit()
        return dict(row)


@app.put("/api/v1/projects/{project_id}/links")
def update_project_links(project_id: UUID, payload: ProjectLinksUpdate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        _assert_project_owner(db, project_id, current_user["id"])
        row = db.execute(
            text(
                "UPDATE projects SET context_links = CAST(:links AS jsonb), updated_at = NOW() "
                "WHERE id = :id AND owner_id = :uid RETURNING id, slug, name, context_links"
            ),
            {"id": project_id, "uid": current_user["id"], "links": json.dumps([l.model_dump() for l in payload.context_links])},
        ).mappings().first()
        write_audit_log(db, "owner", "project.update_links", "projects", project_id, {"count": len(payload.context_links)})
        db.commit()
        return dict(row)


@app.delete("/api/v1/projects/{project_id}")
def delete_project(project_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM projects WHERE id = :id AND owner_id = :uid RETURNING id, slug"),
            {"id": project_id, "uid": current_user["id"]},
        ).mappings().first()
        if not res:
            raise HTTPException(status_code=404, detail="Project tidak ditemukan")
        write_audit_log(db, "owner", "project.delete", "projects", project_id, {"slug": res["slug"]})
        db.commit()
        return {"deleted": str(project_id)}


# ---------------- Records ----------------
@app.get("/api/v1/records")
def list_records(project_id: Optional[UUID] = None, category: Optional[str] = None, actor: dict = Depends(get_actor)):
    query = (
        "SELECT r.id, r.project_id, r.category, r.title, r.content_md, r.status, r.classification, "
        "r.actor_type, r.source_type, r.source_ref, r.occurred_at, r.recorded_at "
        "FROM records r JOIN projects p ON p.id = r.project_id "
        "WHERE p.owner_id = :uid"
    )
    params: dict = {"uid": actor["id"]}
    if project_id:
        query += " AND r.project_id = :project_id"
        params["project_id"] = project_id
    if category:
        query += " AND r.category = :category"
        params["category"] = category
    query += " ORDER BY r.occurred_at DESC LIMIT 100"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/records", status_code=201)
def create_record(payload: RecordCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        _assert_project_owner(db, payload.project_id, actor["id"])
        if payload.idempotency_key:
            existing = db.execute(
                text(
                    "SELECT id, project_id, category, title, content_md, classification, actor_type, occurred_at, recorded_at, idempotency_key "
                    "FROM records WHERE project_id = :pid AND idempotency_key = :ikey LIMIT 1"
                ),
                {"pid": payload.project_id, "ikey": payload.idempotency_key},
            ).mappings().first()
            if existing:
                return dict(existing)
        data = payload.model_dump()
        data["actor_type"] = actor["actor_type"]
        if actor["actor_type"] == "trusted_agent":
            data["source_type"] = "mcp"
        row = db.execute(
            text(
                "INSERT INTO records (project_id, category, title, content_md, classification, actor_type, source_type, source_ref, idempotency_key) "
                "VALUES (:project_id, :category, :title, :content_md, :classification, :actor_type, :source_type, :source_ref, :idempotency_key) "
                "RETURNING id, project_id, category, title, content_md, classification, actor_type, occurred_at, recorded_at, idempotency_key"
            ),
            data,
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "record.create", "records", row["id"], {"category": row["category"], "title": row["title"]})
        db.commit()
        return dict(row)


@app.put("/api/v1/records/{record_id}")
def update_record(record_id: UUID, payload: RecordUpdate, current_user: dict = Depends(get_current_user)):
    updates = {
        k: v
        for k, v in payload.model_dump().items()
        if v is not None and k in ALLOWED_RECORD_UPDATE_FIELDS
    }
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = record_id
    updates["uid"] = current_user["id"]
    with SessionLocal() as db:
        row = db.execute(
            text(
                f"UPDATE records r SET {set_clause}, updated_at = NOW() "
                "FROM projects p WHERE r.project_id = p.id AND r.id = :id AND p.owner_id = :uid "
                "RETURNING r.id, r.project_id, r.category, r.title, r.content_md, r.classification, r.actor_type, r.updated_at"
            ),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Record tidak ditemukan")
        write_audit_log(db, "owner", "record.update", "records", record_id, {"fields": list(updates.keys())})
        db.commit()
        return dict(row)


@app.delete("/api/v1/records/{record_id}")
def delete_record(record_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text(
                "DELETE FROM records r USING projects p "
                "WHERE r.project_id = p.id AND r.id = :id AND p.owner_id = :uid "
                "RETURNING r.id, r.title"
            ),
            {"id": record_id, "uid": current_user["id"]},
        ).mappings().first()
        if not res:
            raise HTTPException(status_code=404, detail="Record tidak ditemukan")
        write_audit_log(db, "owner", "record.delete", "records", record_id, {"title": res["title"]})
        db.commit()
        return {"deleted": str(record_id)}


# ---------------- Knowledge & Standup ----------------
@app.post("/api/v1/knowledge/daily-summary")
def create_daily_summary(payload: DailySummaryRequest, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        _assert_project_owner(db, payload.project_id, actor["id"])
        result = generate_daily_summary(db, payload.project_id, payload.summary_date)
        write_audit_log(db, actor["actor_type"], "summary.generate", "daily_summaries", result.get("id"))
        db.commit()
        return result


@app.get("/api/v1/knowledge/daily-summary")
def list_daily_summaries(project_id: Optional[UUID] = None, actor: dict = Depends(get_actor)):
    query = (
        "SELECT ds.id, ds.project_id, ds.summary_date, ds.content_md, ds.created_at "
        "FROM daily_summaries ds JOIN projects p ON p.id = ds.project_id "
        "WHERE p.owner_id = :uid"
    )
    params: dict = {"uid": actor["id"]}
    if project_id:
        query += " AND ds.project_id = :project_id"
        params["project_id"] = project_id
    query += " ORDER BY ds.summary_date DESC LIMIT 30"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/knowledge/standup")
def generate_standup_report(payload: StandupRequest, actor: dict = Depends(get_actor)):
    target_date = payload.summary_date or datetime.now(WIB).date()
    sql = (
        "SELECT r.category, r.title, r.actor_type, r.occurred_at, p.name AS project_name "
        "FROM records r JOIN projects p ON p.id = r.project_id "
        "WHERE p.owner_id = :uid "
        "AND DATE(r.occurred_at AT TIME ZONE 'Asia/Jakarta') = :d "
        "AND r.classification NOT IN ('secret', 'confidential')"
    )
    params: dict = {"uid": actor["id"], "d": target_date}
    if payload.project_id:
        sql += " AND r.project_id = :pid"
        params["pid"] = payload.project_id
    sql += " ORDER BY r.occurred_at ASC"

    with SessionLocal() as db:
        rows = db.execute(text(sql), params).mappings().all()
        if not rows:
            rows = db.execute(
                text(
                    "SELECT r.category, r.title, r.actor_type, r.occurred_at, p.name AS project_name "
                    "FROM records r JOIN projects p ON p.id = r.project_id "
                    "WHERE p.owner_id = :uid AND r.classification NOT IN ('secret', 'confidential') "
                    "ORDER BY r.occurred_at DESC LIMIT 5"
                ),
                {"uid": actor["id"]},
            ).mappings().all()
            header = f"📋 *Update Progress Kerja* ({target_date.strftime('%d %b %Y')} — WIB)\n_(Ringkasan dari aktivitas terbaru)_"
        else:
            header = f"📋 *Update Progress Kerja* ({target_date.strftime('%d %b %Y')} — WIB)"

        if not rows:
            return {"date": target_date.isoformat(), "report_text": f"{header}\n\nBelum ada catatan aktivitas yang aman dibagikan."}

        done = [r for r in rows if r["category"] in ("implementation", "test", "decision", "summary")]
        issues = [r for r in rows if r["category"] in ("issue", "pending")]
        others = [r for r in rows if r not in done and r not in issues]

        lines = [header, ""]
        if done:
            lines.append("*Selesai / Progress:*")
            for r in done:
                lines.append(f"- [{r['project_name']}] {r['title']}")
            lines.append("")
        if issues:
            lines.append("*Kendala / Pending:*")
            for r in issues:
                lines.append(f"- [{r['project_name']}] {r['title']}")
            lines.append("")
        if others:
            lines.append("*Catatan Lain:*")
            for r in others:
                lines.append(f"- [{r['project_name']}] {r['title']}")
            lines.append("")
        lines.append("_Dibuat otomatis oleh SIKI Secretary_")
        return {"date": target_date.isoformat(), "report_text": "\n".join(lines)}


# ---------------- LinkedIn ----------------
@app.post("/api/v1/linkedin/drafts", status_code=201)
def create_linkedin_draft(payload: LinkedInDraftRequest, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        _assert_project_owner(db, payload.project_id, actor["id"])
        result = generate_linkedin_draft(db, payload.project_id, payload.title)
        write_audit_log(db, actor["actor_type"], "linkedin_draft.create", "linkedin_drafts", result.get("id"))
        db.commit()
        return result


@app.get("/api/v1/linkedin/drafts")
def list_linkedin_drafts(project_id: Optional[UUID] = None, actor: dict = Depends(get_actor)):
    query = (
        "SELECT ld.id, ld.project_id, ld.title, ld.draft_md, ld.status, ld.created_at "
        "FROM linkedin_drafts ld JOIN projects p ON p.id = ld.project_id "
        "WHERE p.owner_id = :uid"
    )
    params: dict = {"uid": actor["id"]}
    if project_id:
        query += " AND ld.project_id = :project_id"
        params["project_id"] = project_id
    query += " ORDER BY ld.created_at DESC LIMIT 30"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


# ---------------- Search & Smart Mascot Chat ----------------
@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        return {"items": search_records(db, q, owner_id=actor["id"], project_id=project_id, include_sensitive=include_sensitive)}


@app.get("/api/v1/ai/status")
def ai_status(actor: dict = Depends(get_actor)):
    return check_ollama_status()


@app.post("/api/v1/chat")
def chat_with_siki(payload: ChatRequest, actor: dict = Depends(get_actor)):
    q = payload.message.strip()
    name = payload.mascot_name or "Siki"
    p = payload.personality

    intros = {
        "Cheerful": f"Hai! {name} siap bantu! ✨ ",
        "Calm": f"Halo. {name} sudah cek catatanmu. ",
        "Genius": f"Analisis {name} berdasarkan memori SIKI: ",
        "Sassy": f"Oke, dengerin {name} ya~ 💅 ",
    }
    prefix = intros.get(p, intros["Cheerful"])

    with SessionLocal() as db:
        proj_count = db.execute(text("SELECT COUNT(*) FROM projects WHERE owner_id = :uid"), {"uid": actor["id"]}).scalar() or 0
        rec_count = db.execute(
            text("SELECT COUNT(*) FROM records r JOIN projects p ON p.id = r.project_id WHERE p.owner_id = :uid"),
            {"uid": actor["id"]},
        ).scalar() or 0
        matches = search_records(db, q, owner_id=actor["id"], include_sensitive=False)

        if not matches:
            tokens = [t for t in q.replace("?", "").split() if len(t) >= 3]
            stop = {"apa", "aja", "yang", "dan", "dari", "untuk", "berapa", "bagaimana", "dimana", "siapa", "nya", "ada", "saya", "aku"}
            keywords = [t for t in tokens if t.lower() not in stop]
            seen_ids = set()
            for kw in keywords[:3]:
                for m in search_records(db, kw, owner_id=actor["id"], include_sensitive=False):
                    if m["id"] not in seen_ids:
                        seen_ids.add(m["id"])
                        matches.append(m)

        if matches:
            blocks = []
            for m in matches[:4]:
                snippet = _extract_snippet(m.get("content_md") or "", q)
                if not snippet:
                    for kw in q.split():
                        if len(kw) >= 3 and kw.lower() in (m.get("content_md") or "").lower():
                            snippet = _extract_snippet(m.get("content_md") or "", kw)
                            break
                wib_time = _format_wib(m.get("occurred_at"))
                actor_lbl = "🤖 MCP" if m.get("actor_type") == "trusted_agent" else "👤 Manual"
                block = f"• [{m['category']}] {m['title']} ({wib_time} • {actor_lbl})"
                if snippet:
                    block += f"\n   ↳ {snippet}"
                blocks.append(block)
            sources = [{"id": str(m["id"]), "title": m["title"], "category": m["category"]} for m in matches[:4]]
            ai_reply = generate_chat_reply(q, blocks, name, p)
            if ai_reply:
                return {"reply": ai_reply, "mode": "ollama", "sources": sources}
            return {"reply": f"{prefix}Aku menemukan {len(matches)} catatan relevan:\n" + "\n".join(blocks), "mode": "keyword_fallback", "sources": sources}

        if any(w in q.lower() for w in ["project", "proyek", "record", "catatan", "ringkas", "status", "apa"]):
            recent = db.execute(
                text(
                    "SELECT r.category, r.title, r.actor_type, r.occurred_at FROM records r "
                    "JOIN projects p ON p.id = r.project_id "
                    "WHERE p.owner_id = :uid AND r.classification NOT IN ('secret', 'confidential') "
                    "ORDER BY r.occurred_at DESC LIMIT 5"
                ),
                {"uid": actor["id"]},
            ).mappings().all()
            if not recent:
                return {"reply": f"{prefix}Saat ini ada {proj_count} project dan belum ada record yang tersimpan."}
            bullets = "\n".join(f"• [{r['category']}] {r['title']} ({_format_wib(r['occurred_at'])})" for r in recent)
            return {"reply": f"{prefix}Kamu punya {proj_count} project dan {rec_count} record. Ini aktivitas terbarumu:\n{bullets}"}

        return {"reply": f"{prefix}Belum ada catatan tentang \"{q}\" di SIKI. Coba buat record baru di menu Workspace!"}


# ---------------- Travel Itinerary (Owner-Scoped) ----------------
@app.get("/api/v1/itinerary")
def list_itinerary(trip_name: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = (
        "SELECT id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at "
        "FROM itineraries WHERE owner_id = :uid"
    )
    params: dict = {"uid": current_user["id"]}
    if trip_name:
        query += " AND trip_name = :trip_name"
        params["trip_name"] = trip_name
    query += " ORDER BY trip_name ASC, day_number ASC, time_slot ASC, created_at ASC"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        items = []
        for r in rows:
            d = dict(r)
            d["budget"] = float(d["budget"] or 0)
            items.append(d)
        return {"items": items}


@app.post("/api/v1/itinerary", status_code=201)
def create_itinerary_item(payload: ItineraryCreate, current_user: dict = Depends(get_current_user)):
    params = payload.model_dump()
    params["owner_id"] = current_user["id"]
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO itineraries (owner_id, trip_name, day_number, time_slot, activity, location, category, notes, budget) "
                "VALUES (:owner_id, :trip_name, :day_number, :time_slot, :activity, :location, :category, :notes, :budget) "
                "RETURNING id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at"
            ),
            params,
        ).mappings().first()
        write_audit_log(db, "owner", "itinerary.create", "itineraries", row["id"], {"trip_name": row["trip_name"]})
        db.commit()
        d = dict(row)
        d["budget"] = float(d["budget"] or 0)
        return d


@app.put("/api/v1/itinerary/{item_id}")
def update_itinerary_item(item_id: UUID, payload: ItineraryUpdate, current_user: dict = Depends(get_current_user)):
    updates = {
        k: v
        for k, v in payload.model_dump().items()
        if v is not None and k in ALLOWED_ITINERARY_UPDATE_FIELDS
    }
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = item_id
    updates["uid"] = current_user["id"]
    with SessionLocal() as db:
        row = db.execute(
            text(
                f"UPDATE itineraries SET {set_clause} WHERE id = :id AND owner_id = :uid "
                "RETURNING id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at"
            ),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Item itinerary tidak ditemukan")
        write_audit_log(db, "owner", "itinerary.update", "itineraries", item_id, {"fields": list(updates.keys())})
        db.commit()
        d = dict(row)
        d["budget"] = float(d["budget"] or 0)
        return d


@app.delete("/api/v1/itinerary/{item_id}")
def delete_itinerary_item(item_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM itineraries WHERE id = :id AND owner_id = :uid RETURNING id"),
            {"id": item_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Item itinerary tidak ditemukan")
        write_audit_log(db, "owner", "itinerary.delete", "itineraries", item_id)
        db.commit()
        return {"deleted": str(item_id)}


# ---------------- R4: LinkedIn Draft Update/Delete ----------------
ALLOWED_DRAFT_UPDATE_FIELDS = {"title", "draft_md", "status"}


class LinkedInDraftUpdate(BaseModel):
    title: Optional[str] = None
    draft_md: Optional[str] = None
    status: Optional[str] = None


@app.put("/api/v1/linkedin/drafts/{draft_id}")
def update_linkedin_draft(draft_id: UUID, payload: LinkedInDraftUpdate, current_user: dict = Depends(get_current_user)):
    updates = {
        k: v
        for k, v in payload.model_dump().items()
        if v is not None and k in ALLOWED_DRAFT_UPDATE_FIELDS
    }
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    if "status" in updates and updates["status"] not in ("draft", "reviewed", "archived"):
        raise HTTPException(status_code=400, detail="Status harus draft, reviewed, atau archived")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = draft_id
    updates["uid"] = current_user["id"]
    with SessionLocal() as db:
        row = db.execute(
            text(
                f"UPDATE linkedin_drafts ld SET {set_clause}, updated_at = NOW() "
                "FROM projects p WHERE ld.project_id = p.id AND ld.id = :id AND p.owner_id = :uid "
                "RETURNING ld.id, ld.project_id, ld.title, ld.draft_md, ld.status, ld.updated_at"
            ),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Draft tidak ditemukan")
        write_audit_log(db, "owner", "linkedin_draft.update", "linkedin_drafts", draft_id, {"fields": list(updates.keys())})
        db.commit()
        return dict(row)


@app.delete("/api/v1/linkedin/drafts/{draft_id}")
def delete_linkedin_draft(draft_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text(
                "DELETE FROM linkedin_drafts ld USING projects p "
                "WHERE ld.project_id = p.id AND ld.id = :id AND p.owner_id = :uid RETURNING ld.id"
            ),
            {"id": draft_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Draft tidak ditemukan")
        write_audit_log(db, "owner", "linkedin_draft.delete", "linkedin_drafts", draft_id)
        db.commit()
        return {"deleted": str(draft_id)}


# ---------------- R4: DB-Backed Reminders, Packing List & Preferences ----------------
class ReminderCreate(BaseModel):
    text: str
    time_slot: str = "10:00"


class ReminderUpdate(BaseModel):
    done: Optional[bool] = None
    text: Optional[str] = None
    time_slot: Optional[str] = None


@app.get("/api/v1/reminders")
def list_reminders(current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT id, text, time_slot, done, created_at FROM user_reminders WHERE owner_id = :uid ORDER BY created_at DESC"),
            {"uid": current_user["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/reminders", status_code=201)
def create_reminder(payload: ReminderCreate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO user_reminders (owner_id, text, time_slot) "
                "VALUES (:uid, :text, :time_slot) RETURNING id, text, time_slot, done, created_at"
            ),
            {"uid": current_user["id"], "text": payload.text.strip(), "time_slot": payload.time_slot},
        ).mappings().first()
        db.commit()
        return dict(row)


@app.put("/api/v1/reminders/{rem_id}")
def update_reminder(rem_id: UUID, payload: ReminderUpdate, current_user: dict = Depends(get_current_user)):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None and k in {"done", "text", "time_slot"}}
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = rem_id
    updates["uid"] = current_user["id"]
    with SessionLocal() as db:
        row = db.execute(
            text(f"UPDATE user_reminders SET {set_clause} WHERE id = :id AND owner_id = :uid RETURNING id, text, time_slot, done"),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Reminder tidak ditemukan")
        db.commit()
        return dict(row)


@app.delete("/api/v1/reminders/{rem_id}")
def delete_reminder(rem_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM user_reminders WHERE id = :id AND owner_id = :uid RETURNING id"),
            {"id": rem_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Reminder tidak ditemukan")
        db.commit()
        return {"deleted": str(rem_id)}


class PackingCreate(BaseModel):
    trip_name: str = "Umum"
    text: str


class PackingUpdate(BaseModel):
    checked: bool


@app.get("/api/v1/packing")
def list_packing(trip_name: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    sql = "SELECT id, trip_name, text, checked, created_at FROM user_packing_items WHERE owner_id = :uid"
    params: dict = {"uid": current_user["id"]}
    if trip_name:
        sql += " AND trip_name = :trip_name"
        params["trip_name"] = trip_name
    sql += " ORDER BY created_at ASC"
    with SessionLocal() as db:
        rows = db.execute(text(sql), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/packing", status_code=201)
def create_packing(payload: PackingCreate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO user_packing_items (owner_id, trip_name, text) "
                "VALUES (:uid, :trip_name, :text) RETURNING id, trip_name, text, checked, created_at"
            ),
            {"uid": current_user["id"], "trip_name": payload.trip_name, "text": payload.text.strip()},
        ).mappings().first()
        db.commit()
        return dict(row)


@app.put("/api/v1/packing/{item_id}")
def update_packing(item_id: UUID, payload: PackingUpdate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text("UPDATE user_packing_items SET checked = :checked WHERE id = :id AND owner_id = :uid RETURNING id, trip_name, text, checked"),
            {"checked": payload.checked, "id": item_id, "uid": current_user["id"]},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Item tidak ditemukan")
        db.commit()
        return dict(row)


@app.delete("/api/v1/packing/{item_id}")
def delete_packing(item_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM user_packing_items WHERE id = :id AND owner_id = :uid RETURNING id"),
            {"id": item_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Item tidak ditemukan")
        db.commit()
        return {"deleted": str(item_id)}


class PreferencesUpdate(BaseModel):
    mascot_prefs: dict


@app.get("/api/v1/preferences")
def get_preferences(current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text("SELECT mascot_prefs FROM user_preferences WHERE owner_id = :uid"),
            {"uid": current_user["id"]},
        ).mappings().first()
        return {"mascot_prefs": row["mascot_prefs"] if row else None}


@app.put("/api/v1/preferences")
def update_preferences(payload: PreferencesUpdate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        db.execute(
            text(
                "INSERT INTO user_preferences (owner_id, mascot_prefs, updated_at) "
                "VALUES (:uid, CAST(:prefs AS jsonb), NOW()) "
                "ON CONFLICT (owner_id) DO UPDATE SET mascot_prefs = EXCLUDED.mascot_prefs, updated_at = NOW()"
            ),
            {"uid": current_user["id"], "prefs": json.dumps(payload.mascot_prefs)},
        )
        db.commit()
        return {"mascot_prefs": payload.mascot_prefs}


# ---------------- R4: Decisions, Audit Logs & Issue Metadata ----------------
class DecisionCreate(BaseModel):
    project_id: UUID
    decision_code: str
    title: str
    rationale: Optional[str] = ""
    approval_status: str = "pending"


@app.get("/api/v1/decisions")
def list_decisions(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text(
                "SELECT d.id, d.project_id, p.name AS project_name, d.decision_code, d.title, d.rationale, d.approval_status, d.approved_at "
                "FROM decisions d JOIN projects p ON p.id = d.project_id "
                "WHERE p.owner_id = :uid ORDER BY d.decision_code ASC"
            ),
            {"uid": actor["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/decisions", status_code=201)
def create_decision(payload: DecisionCreate, current_user: dict = Depends(get_current_user)):
    if payload.approval_status not in ("pending", "approved", "revise", "blocked"):
        raise HTTPException(status_code=400, detail="approval_status tidak valid")
    with SessionLocal() as db:
        _assert_project_owner(db, payload.project_id, current_user["id"])
        row = db.execute(
            text(
                "INSERT INTO decisions (project_id, decision_code, title, rationale, approval_status, approved_at) "
                "VALUES (:project_id, :decision_code, :title, :rationale, :approval_status, CASE WHEN :approval_status = 'approved' THEN NOW() ELSE NULL END) "
                "RETURNING id, project_id, decision_code, title, rationale, approval_status, approved_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        write_audit_log(db, "owner", "decision.create", "decisions", row["id"], {"code": row["decision_code"]})
        db.commit()
        return dict(row)


@app.get("/api/v1/audit-logs")
def list_audit_logs(current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT id, actor_type, action, target_table, target_id, details_json, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 50")
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


class IssueMetaCreate(BaseModel):
    project_id: UUID
    record_id: Optional[UUID] = None
    severity: str = "medium"
    status: str = "open"
    root_cause: str = ""
    resolution: str = ""


@app.get("/api/v1/issues")
def list_issues(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text(
                "SELECT i.id, i.project_id, p.name AS project_name, i.record_id, i.severity, i.status, i.root_cause, i.resolution, i.created_at, i.resolved_at "
                "FROM issues i JOIN projects p ON p.id = i.project_id "
                "WHERE p.owner_id = :uid ORDER BY i.created_at DESC"
            ),
            {"uid": actor["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/issues", status_code=201)
def create_issue_meta(payload: IssueMetaCreate, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        _assert_project_owner(db, payload.project_id, current_user["id"])
        row = db.execute(
            text(
                "INSERT INTO issues (project_id, record_id, severity, status, root_cause, resolution) "
                "VALUES (:project_id, :record_id, :severity, :status, :root_cause, :resolution) "
                "RETURNING id, project_id, record_id, severity, status, root_cause, resolution, created_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        write_audit_log(db, "owner", "issue.create", "issues", row["id"], {"severity": row["severity"]})
        db.commit()
        return dict(row)


# ---------------- R5: Automation & Integration Registry ----------------
class AutomationCreate(BaseModel):
    project_id: Optional[UUID] = None
    name: str
    platform: str = "n8n"
    workflow_id: str = ""
    trigger_type: str = ""
    status: str = "active"
    url: str = ""
    notes: str = ""


class IntegrationCreate(BaseModel):
    project_id: Optional[UUID] = None
    service_name: str
    base_url: str = ""
    env_var_names: str = ""
    status: str = "active"
    notes: str = ""


@app.get("/api/v1/automations")
def list_automations(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text(
                "SELECT a.id, a.project_id, p.name AS project_name, a.name, a.platform, a.workflow_id, "
                "a.trigger_type, a.status, a.url, a.notes, a.created_at "
                "FROM automations a LEFT JOIN projects p ON p.id = a.project_id "
                "WHERE a.owner_id = :uid ORDER BY a.created_at DESC"
            ),
            {"uid": actor["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/automations", status_code=201)
def create_automation(payload: AutomationCreate, actor: dict = Depends(get_actor)):
    if payload.status not in ("active", "paused", "draft", "archived"):
        raise HTTPException(status_code=400, detail="Status automation tidak valid")
    params = payload.model_dump()
    params["owner_id"] = actor["id"]
    with SessionLocal() as db:
        if payload.project_id:
            _assert_project_owner(db, payload.project_id, actor["id"])
        row = db.execute(
            text(
                "INSERT INTO automations (owner_id, project_id, name, platform, workflow_id, trigger_type, status, url, notes) "
                "VALUES (:owner_id, :project_id, :name, :platform, :workflow_id, :trigger_type, :status, :url, :notes) "
                "RETURNING id, project_id, name, platform, workflow_id, trigger_type, status, url, notes, created_at"
            ),
            params,
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "automation.create", "automations", row["id"], {"name": row["name"]})
        db.commit()
        return dict(row)


@app.delete("/api/v1/automations/{item_id}")
def delete_automation(item_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM automations WHERE id = :id AND owner_id = :uid RETURNING id"),
            {"id": item_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Automation tidak ditemukan")
        write_audit_log(db, "owner", "automation.delete", "automations", item_id)
        db.commit()
        return {"deleted": str(item_id)}


@app.get("/api/v1/integrations")
def list_integrations(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text(
                "SELECT i.id, i.project_id, p.name AS project_name, i.service_name, i.base_url, "
                "i.env_var_names, i.status, i.notes, i.created_at "
                "FROM integrations i LEFT JOIN projects p ON p.id = i.project_id "
                "WHERE i.owner_id = :uid ORDER BY i.created_at DESC"
            ),
            {"uid": actor["id"]},
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/integrations", status_code=201)
def create_integration(payload: IntegrationCreate, actor: dict = Depends(get_actor)):
    if payload.status not in ("active", "planned", "paused", "deprecated"):
        raise HTTPException(status_code=400, detail="Status integration tidak valid")
    params = payload.model_dump()
    params["owner_id"] = actor["id"]
    with SessionLocal() as db:
        if payload.project_id:
            _assert_project_owner(db, payload.project_id, actor["id"])
        row = db.execute(
            text(
                "INSERT INTO integrations (owner_id, project_id, service_name, base_url, env_var_names, status, notes) "
                "VALUES (:owner_id, :project_id, :service_name, :base_url, :env_var_names, :status, :notes) "
                "RETURNING id, project_id, service_name, base_url, env_var_names, status, notes, created_at"
            ),
            params,
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "integration.create", "integrations", row["id"], {"service": row["service_name"]})
        db.commit()
        return dict(row)


@app.delete("/api/v1/integrations/{item_id}")
def delete_integration(item_id: UUID, current_user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("DELETE FROM integrations WHERE id = :id AND owner_id = :uid RETURNING id"),
            {"id": item_id, "uid": current_user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Integration tidak ditemukan")
        write_audit_log(db, "owner", "integration.delete", "integrations", item_id)
        db.commit()
        return {"deleted": str(item_id)}


# --- E1: Smart Daily Secretary (Tasks, Calendar, Briefing, Weekly Review) ---
class TaskCreate(BaseModel):
    title: str
    notes: Optional[str] = None
    project_id: Optional[UUID] = None
    status: str = "todo"
    priority: str = "medium"
    due_at: Optional[datetime] = None
    recurrence_rule: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_at: Optional[datetime] = None
    recurrence_rule: Optional[str] = None


class CalendarEventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    project_id: Optional[UUID] = None
    start_at: datetime
    end_at: Optional[datetime] = None
    all_day: bool = False
    reminder_minutes: int = 15


@app.get("/api/v1/tasks")
def list_tasks(status: Optional[str] = None, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        if status:
            rows = db.execute(
                text("SELECT * FROM tasks WHERE owner_id = :uid AND status = :st ORDER BY due_at ASC NULLS LAST, created_at DESC"),
                {"uid": actor["id"], "st": status},
            ).mappings().all()
        else:
            rows = db.execute(
                text("SELECT * FROM tasks WHERE owner_id = :uid ORDER BY CASE WHEN status='done' THEN 1 ELSE 0 END, due_at ASC NULLS LAST, created_at DESC"),
                {"uid": actor["id"]},
            ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/tasks", status_code=201)
def create_task(payload: TaskCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                INSERT INTO tasks (owner_id, project_id, title, notes, status, priority, due_at, recurrence_rule, source)
                VALUES (:uid, :pid, :title, :notes, :status, :priority, :due_at, :rec, :src)
                RETURNING *
                """
            ),
            {
                "uid": actor["id"],
                "pid": str(payload.project_id) if payload.project_id else None,
                "title": payload.title.strip(),
                "notes": payload.notes,
                "status": payload.status,
                "priority": payload.priority,
                "due_at": payload.due_at,
                "rec": payload.recurrence_rule,
                "src": actor["actor_type"],
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "task.create", "tasks", row["id"])
        db.commit()
    return dict(row)


@app.put("/api/v1/tasks/{task_id}")
def update_task(task_id: UUID, payload: TaskUpdate, actor: dict = Depends(get_actor)):
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"title", "notes", "status", "priority", "due_at", "recurrence_rule"}
    fields = {k: v for k, v in updates.items() if k in allowed}
    if "status" in fields:
        fields["completed_at"] = datetime.now(timezone.utc) if fields["status"] == "done" else None
    set_clause = ", ".join(f"{k} = :{k}" for k in fields) + ", updated_at = NOW()"
    params = {**fields, "tid": str(task_id), "uid": actor["id"]}
    with SessionLocal() as db:
        row = db.execute(
            text(f"UPDATE tasks SET {set_clause} WHERE id = :tid AND owner_id = :uid RETURNING *"),
            params,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Task not found")
        write_audit_log(db, actor["actor_type"], "task.update", "tasks", task_id)
        db.commit()
    return dict(row)


@app.delete("/api/v1/tasks/{task_id}")
def delete_task(task_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM tasks WHERE id = :tid AND owner_id = :uid RETURNING id"), {"tid": str(task_id), "uid": user["id"]}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Task not found")
        write_audit_log(db, "owner", "task.delete", "tasks", task_id)
        db.commit()
    return {"status": "deleted", "id": str(task_id)}


@app.get("/api/v1/calendar")
def list_calendar_events(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT * FROM calendar_events WHERE owner_id = :uid ORDER BY start_at ASC"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/calendar", status_code=201)
def create_calendar_event(payload: CalendarEventCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                INSERT INTO calendar_events (owner_id, project_id, title, description, start_at, end_at, all_day, reminder_minutes)
                VALUES (:uid, :pid, :title, :desc, :start_at, :end_at, :all_day, :rem)
                RETURNING *
                """
            ),
            {
                "uid": actor["id"],
                "pid": str(payload.project_id) if payload.project_id else None,
                "title": payload.title.strip(),
                "desc": payload.description,
                "start_at": payload.start_at,
                "end_at": payload.end_at,
                "all_day": payload.all_day,
                "rem": payload.reminder_minutes,
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "calendar.create", "calendar_events", row["id"])
        db.commit()
    return dict(row)


@app.delete("/api/v1/calendar/{event_id}")
def delete_calendar_event(event_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM calendar_events WHERE id = :eid AND owner_id = :uid RETURNING id"), {"eid": str(event_id), "uid": user["id"]}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Event not found")
        write_audit_log(db, "owner", "calendar.delete", "calendar_events", event_id)
        db.commit()
    return {"status": "deleted", "id": str(event_id)}


@app.get("/api/v1/daily/briefing")
def get_daily_briefing(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        open_tasks = db.execute(
            text("SELECT * FROM tasks WHERE owner_id = :uid AND status != 'done' ORDER BY due_at ASC NULLS LAST LIMIT 15"),
            {"uid": actor["id"]},
        ).mappings().all()
        overdue_count = db.execute(
            text("SELECT COUNT(*) FROM tasks WHERE owner_id = :uid AND status != 'done' AND due_at IS NOT NULL AND due_at < NOW()"),
            {"uid": actor["id"]},
        ).scalar() or 0
        reminders = db.execute(
            text("SELECT * FROM user_reminders WHERE owner_id = :uid AND done = FALSE ORDER BY created_at DESC LIMIT 10"),
            {"uid": actor["id"]},
        ).mappings().all()
        events = db.execute(
            text("SELECT * FROM calendar_events WHERE owner_id = :uid AND start_at >= NOW() - INTERVAL '1 day' ORDER BY start_at ASC LIMIT 10"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {
        "open_tasks": [dict(r) for r in open_tasks],
        "overdue_count": overdue_count,
        "pending_reminders": [dict(r) for r in reminders],
        "upcoming_events": [dict(r) for r in events],
    }


@app.get("/api/v1/daily/weekly-review")
def get_weekly_review(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        completed_tasks = db.execute(
            text("SELECT COUNT(*) FROM tasks WHERE owner_id = :uid AND status = 'done' AND completed_at >= NOW() - INTERVAL '7 days'"),
            {"uid": actor["id"]},
        ).scalar() or 0
        records_7d = db.execute(
            text("SELECT COUNT(*) FROM records r JOIN projects p ON p.id = r.project_id WHERE p.owner_id = :uid AND r.occurred_at >= NOW() - INTERVAL '7 days'"),
            {"uid": actor["id"]},
        ).scalar() or 0
    return {"completed_tasks_7d": completed_tasks, "records_7d": records_7d}


# --- E6A: Human-in-the-Loop Action Proposals ---
class ProposalCreate(BaseModel):
    agent_name: str = "siki-ai"
    action_type: str
    title: str
    payload_json: dict = {}
    expires_at: Optional[datetime] = None


class ProposalDecision(BaseModel):
    reason: Optional[str] = None


@app.get("/api/v1/proposals")
def list_proposals(status: Optional[str] = None, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        db.execute(
            text("UPDATE action_proposals SET status = 'expired' WHERE owner_id = :uid AND status = 'pending' AND expires_at IS NOT NULL AND expires_at < NOW()"),
            {"uid": actor["id"]},
        )
        db.commit()
        if status:
            rows = db.execute(
                text("SELECT * FROM action_proposals WHERE owner_id = :uid AND status = :st ORDER BY created_at DESC"),
                {"uid": actor["id"], "st": status},
            ).mappings().all()
        else:
            rows = db.execute(
                text("SELECT * FROM action_proposals WHERE owner_id = :uid ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END, created_at DESC"),
                {"uid": actor["id"]},
            ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/proposals", status_code=201)
def create_proposal(payload: ProposalCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                INSERT INTO action_proposals (owner_id, agent_name, action_type, title, payload_json, expires_at)
                VALUES (:uid, :agent, :atype, :title, CAST(:pjson AS jsonb), :exp)
                RETURNING *
                """
            ),
            {
                "uid": actor["id"],
                "agent": payload.agent_name,
                "atype": payload.action_type,
                "title": payload.title.strip(),
                "pjson": json.dumps(payload.payload_json),
                "exp": payload.expires_at,
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "proposal.create", "action_proposals", row["id"], {"action_type": payload.action_type})
        db.commit()
    return dict(row)


@app.post("/api/v1/proposals/{proposal_id}/approve")
def approve_proposal(proposal_id: UUID, body: Optional[ProposalDecision] = None, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                UPDATE action_proposals
                SET status = 'approved', reason = COALESCE(:reason, reason), reviewed_at = NOW()
                WHERE id = :pid AND owner_id = :uid AND status = 'pending'
                RETURNING *
                """
            ),
            {"pid": str(proposal_id), "uid": user["id"], "reason": body.reason if body else None},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Pending proposal not found")
        write_audit_log(db, "owner", "proposal.approve", "action_proposals", proposal_id)
        db.commit()
    return dict(row)


@app.post("/api/v1/proposals/{proposal_id}/reject")
def reject_proposal(proposal_id: UUID, body: Optional[ProposalDecision] = None, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                UPDATE action_proposals
                SET status = 'rejected', reason = COALESCE(:reason, reason), reviewed_at = NOW()
                WHERE id = :pid AND owner_id = :uid AND status = 'pending'
                RETURNING *
                """
            ),
            {"pid": str(proposal_id), "uid": user["id"], "reason": body.reason if body else None},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Pending proposal not found")
        write_audit_log(db, "owner", "proposal.reject", "action_proposals", proposal_id)
        db.commit()
    return dict(row)


# --- E2: Smart Capture & Universal Inbox ---
class InboxCreate(BaseModel):
    capture_type: str = "text"
    raw_content: str
    source_url: Optional[str] = None
    suggested_category: str = "note"


class InboxPromote(BaseModel):
    target: str = "task"  # "task" or "record"
    project_id: Optional[UUID] = None
    title: Optional[str] = None


@app.get("/api/v1/inbox")
def list_inbox(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT * FROM inbox_items WHERE owner_id = :uid ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END, created_at DESC"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/inbox", status_code=201)
def create_inbox_item(payload: InboxCreate, actor: dict = Depends(get_actor)):
    content = payload.raw_content.strip()
    chash = hashlib.sha256(content.encode("utf-8")).hexdigest()
    with SessionLocal() as db:
        dup = db.execute(
            text("SELECT id FROM inbox_items WHERE owner_id = :uid AND content_hash = :ch LIMIT 1"),
            {"uid": actor["id"], "ch": chash},
        ).first()
        row = db.execute(
            text(
                """
                INSERT INTO inbox_items (owner_id, capture_type, raw_content, source_url, content_hash, suggested_category)
                VALUES (:uid, :ctype, :raw, :url, :ch, :cat)
                RETURNING *
                """
            ),
            {
                "uid": actor["id"],
                "ctype": payload.capture_type,
                "raw": content,
                "url": payload.source_url,
                "ch": chash,
                "cat": payload.suggested_category,
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "inbox.capture", "inbox_items", row["id"])
        db.commit()
    res = dict(row)
    res["duplicate_detected"] = dup is not None
    return res


@app.post("/api/v1/inbox/{item_id}/promote")
def promote_inbox_item(item_id: UUID, body: InboxPromote, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        item = db.execute(
            text("SELECT * FROM inbox_items WHERE id = :iid AND owner_id = :uid"),
            {"iid": str(item_id), "uid": user["id"]},
        ).mappings().first()
        if not item:
            raise HTTPException(status_code=404, detail="Inbox item not found")
        title = (body.title or item["raw_content"][:80]).strip()
        if body.target == "task":
            created = db.execute(
                text(
                    "INSERT INTO tasks (owner_id, project_id, title, notes, source) VALUES (:uid, :pid, :title, :notes, 'inbox') RETURNING id"
                ),
                {"uid": user["id"], "pid": str(body.project_id) if body.project_id else None, "title": title, "notes": item["raw_content"]},
            ).first()
        else:
            if not body.project_id:
                raise HTTPException(status_code=400, detail="project_id required when promoting to record")
            _assert_project_owner(db, body.project_id, user["id"])
            created = db.execute(
                text(
                    "INSERT INTO records (project_id, category, title, content_md, actor_type, source_type) "
                    "VALUES (:pid, :cat, :title, :md, 'owner', 'inbox') RETURNING id"
                ),
                {"pid": body.project_id, "cat": item["suggested_category"], "title": title, "md": item["raw_content"]},
            ).first()
        db.execute(text("UPDATE inbox_items SET status = 'promoted' WHERE id = :iid"), {"iid": str(item_id)})
        write_audit_log(db, "owner", "inbox.promote", "inbox_items", item_id, {"target": body.target})
        db.commit()
    return {"status": "promoted", "target": body.target, "created_id": str(created[0])}


@app.delete("/api/v1/inbox/{item_id}")
def delete_inbox_item(item_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM inbox_items WHERE id = :iid AND owner_id = :uid RETURNING id"), {"iid": str(item_id), "uid": user["id"]}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Inbox item not found")
        write_audit_log(db, "owner", "inbox.delete", "inbox_items", item_id)
        db.commit()
    return {"status": "deleted", "id": str(item_id)}


# --- E3: Activity Timeline & Memory Rollups ---
class WorkSessionCreate(BaseModel):
    project_id: Optional[UUID] = None
    task_id: Optional[UUID] = None
    summary: str
    ended_at: Optional[datetime] = None


@app.get("/api/v1/sessions")
def list_work_sessions(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT * FROM work_sessions WHERE owner_id = :uid ORDER BY started_at DESC LIMIT 50"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/sessions", status_code=201)
def create_work_session(payload: WorkSessionCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO work_sessions (owner_id, project_id, task_id, ended_at, summary) "
                "VALUES (:uid, :pid, :tid, :ended, :sum) RETURNING *"
            ),
            {
                "uid": actor["id"],
                "pid": str(payload.project_id) if payload.project_id else None,
                "tid": str(payload.task_id) if payload.task_id else None,
                "ended": payload.ended_at,
                "sum": payload.summary.strip(),
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "session.create", "work_sessions", row["id"])
        db.commit()
    return dict(row)


@app.get("/api/v1/memory/summary")
def get_memory_summary(period: str = "weekly", actor: dict = Depends(get_actor)):
    days = 30 if period == "monthly" else 7
    with SessionLocal() as db:
        records = db.execute(
            text(
                "SELECT r.id, r.category, r.title, r.occurred_at FROM records r "
                "JOIN projects p ON p.id = r.project_id "
                "WHERE p.owner_id = :uid AND r.occurred_at >= NOW() - (:days * INTERVAL '1 day') "
                "ORDER BY r.occurred_at DESC LIMIT 50"
            ),
            {"uid": actor["id"], "days": days},
        ).mappings().all()
        sessions = db.execute(
            text(
                "SELECT id, summary, started_at FROM work_sessions "
                "WHERE owner_id = :uid AND started_at >= NOW() - (:days * INTERVAL '1 day') "
                "ORDER BY started_at DESC LIMIT 50"
            ),
            {"uid": actor["id"], "days": days},
        ).mappings().all()
    return {"period": period, "days": days, "records": [dict(r) for r in records], "work_sessions": [dict(s) for s in sessions]}


# --- E4: Connected Knowledge System ---
class KnowledgeLinkCreate(BaseModel):
    source_type: str
    source_id: UUID
    target_type: str
    target_id: UUID
    relation_type: str = "related_to"


@app.get("/api/v1/knowledge/links")
def list_knowledge_links(source_id: Optional[UUID] = None, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        if source_id:
            rows = db.execute(
                text(
                    "SELECT * FROM knowledge_links WHERE owner_id = :uid AND (source_id = :sid OR target_id = :sid) ORDER BY created_at DESC"
                ),
                {"uid": actor["id"], "sid": str(source_id)},
            ).mappings().all()
        else:
            rows = db.execute(
                text("SELECT * FROM knowledge_links WHERE owner_id = :uid ORDER BY created_at DESC LIMIT 100"),
                {"uid": actor["id"]},
            ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/knowledge/links", status_code=201)
def create_knowledge_link(payload: KnowledgeLinkCreate, actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                INSERT INTO knowledge_links (owner_id, source_type, source_id, target_type, target_id, relation_type)
                VALUES (:uid, :st, :sid, :tt, :tid, :rel)
                ON CONFLICT (owner_id, source_type, source_id, target_type, target_id, relation_type)
                DO UPDATE SET relation_type = EXCLUDED.relation_type
                RETURNING *
                """
            ),
            {
                "uid": actor["id"],
                "st": payload.source_type,
                "sid": str(payload.source_id),
                "tt": payload.target_type,
                "tid": str(payload.target_id),
                "rel": payload.relation_type,
            },
        ).mappings().first()
        write_audit_log(db, actor["actor_type"], "knowledge.link", "knowledge_links", row["id"])
        db.commit()
    return dict(row)


@app.delete("/api/v1/knowledge/links/{link_id}")
def delete_knowledge_link(link_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM knowledge_links WHERE id = :lid AND owner_id = :uid RETURNING id"), {"lid": str(link_id), "uid": user["id"]}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Knowledge link not found")
        write_audit_log(db, "owner", "knowledge.unlink", "knowledge_links", link_id)
        db.commit()
    return {"status": "deleted", "id": str(link_id)}


# --- E6B: Agent Hub & Multi-Agent Registry ---
class AgentCreate(BaseModel):
    name: str
    scopes: list[str] = ["read", "propose"]


@app.get("/api/v1/agents")
def list_agents(user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT id, name, scopes, active, last_seen_at, created_at FROM agents WHERE owner_id = :uid ORDER BY created_at DESC"),
            {"uid": user["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/agents", status_code=201)
def create_agent(payload: AgentCreate, user: dict = Depends(get_current_user)):
    raw_token = f"siki_ag_{secrets.token_hex(24)}"
    thash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO agents (owner_id, name, token_hash, scopes) "
                "VALUES (:uid, :name, :thash, CAST(:scopes AS jsonb)) "
                "RETURNING id, name, scopes, active, created_at"
            ),
            {"uid": user["id"], "name": payload.name.strip(), "thash": thash, "scopes": json.dumps(payload.scopes)},
        ).mappings().first()
        write_audit_log(db, "owner", "agent.create", "agents", row["id"], {"name": payload.name})
        db.commit()
    res = dict(row)
    res["token"] = raw_token
    return res


@app.delete("/api/v1/agents/{agent_id}")
def revoke_agent(agent_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(
            text("UPDATE agents SET active = FALSE WHERE id = :aid AND owner_id = :uid RETURNING id"),
            {"aid": str(agent_id), "uid": user["id"]},
        ).first()
        if not res:
            raise HTTPException(status_code=404, detail="Agent not found")
        write_audit_log(db, "owner", "agent.revoke", "agents", agent_id)
        db.commit()
    return {"status": "revoked", "id": str(agent_id)}


# --- E7: Career Intelligence & Professional Growth ---
class AchievementCreate(BaseModel):
    project_id: Optional[UUID] = None
    title: str
    impact_md: str
    evidence_record_ids: list[str] = []


class SkillUpsert(BaseModel):
    name: str
    category: str = "engineering"
    level: str = "practicing"


@app.get("/api/v1/achievements")
def list_achievements(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT * FROM achievements WHERE owner_id = :uid ORDER BY achieved_at DESC, created_at DESC"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/achievements", status_code=201)
def create_achievement(payload: AchievementCreate, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO achievements (owner_id, project_id, title, impact_md, evidence_record_ids) "
                "VALUES (:uid, :pid, :title, :imp, CAST(:ev AS jsonb)) RETURNING *"
            ),
            {
                "uid": user["id"],
                "pid": str(payload.project_id) if payload.project_id else None,
                "title": payload.title.strip(),
                "imp": payload.impact_md,
                "ev": json.dumps(payload.evidence_record_ids),
            },
        ).mappings().first()
        write_audit_log(db, "owner", "achievement.create", "achievements", row["id"])
        db.commit()
    return dict(row)


@app.delete("/api/v1/achievements/{ach_id}")
def delete_achievement(ach_id: UUID, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM achievements WHERE id = :aid AND owner_id = :uid RETURNING id"), {"aid": str(ach_id), "uid": user["id"]}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Achievement not found")
        write_audit_log(db, "owner", "achievement.delete", "achievements", ach_id)
        db.commit()
    return {"status": "deleted", "id": str(ach_id)}


@app.get("/api/v1/skills")
def list_skills(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT * FROM skills WHERE owner_id = :uid ORDER BY last_used_at DESC"),
            {"uid": actor["id"]},
        ).mappings().all()
    return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/skills", status_code=201)
def upsert_skill(payload: SkillUpsert, user: dict = Depends(get_current_user)):
    with SessionLocal() as db:
        row = db.execute(
            text(
                """
                INSERT INTO skills (owner_id, name, category, level)
                VALUES (:uid, :name, :cat, :lvl)
                ON CONFLICT (owner_id, name) DO UPDATE SET category = EXCLUDED.category, level = EXCLUDED.level, last_used_at = NOW()
                RETURNING *
                """
            ),
            {"uid": user["id"], "name": payload.name.strip(), "cat": payload.category, "lvl": payload.level},
        ).mappings().first()
        write_audit_log(db, "owner", "skill.upsert", "skills", row["id"])
        db.commit()
    return dict(row)


@app.get("/api/v1/insights/monthly")
def get_monthly_insights(actor: dict = Depends(get_actor)):
    with SessionLocal() as db:
        tasks_done = db.execute(
            text("SELECT COUNT(*) FROM tasks WHERE owner_id = :uid AND status = 'done' AND completed_at >= NOW() - INTERVAL '30 days'"),
            {"uid": actor["id"]},
        ).scalar() or 0
        records_30d = db.execute(
            text("SELECT COUNT(*) FROM records r JOIN projects p ON p.id = r.project_id WHERE p.owner_id = :uid AND r.occurred_at >= NOW() - INTERVAL '30 days'"),
            {"uid": actor["id"]},
        ).scalar() or 0
        achievements_30d = db.execute(
            text("SELECT COUNT(*) FROM achievements WHERE owner_id = :uid AND achieved_at >= CURRENT_DATE - 30"),
            {"uid": actor["id"]},
        ).scalar() or 0
    return {"tasks_done_30d": tasks_done, "records_30d": records_30d, "achievements_30d": achievements_30d}
