import hashlib
import json
import secrets
from datetime import date, datetime, timedelta, timezone
from typing import Optional
from uuid import UUID

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text

from app.db import SessionLocal, check_db_connection
from app.knowledge import generate_daily_summary
from app.linkedin import generate_linkedin_draft
from app.rag import search_records

WIB = timezone(timedelta(hours=7))

app = FastAPI(title="SIKI Backend API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


@app.get("/health")
def health():
    try:
        db_ok = check_db_connection()
        return {"status": "ok", "database": "connected" if db_ok else "error"}
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {exc}")


# ---------------- Projects ----------------
@app.get("/api/v1/projects")
def list_projects(x_user_id: Optional[UUID] = Header(default=None)):
    with SessionLocal() as db:
        if x_user_id:
            rows = db.execute(
                text(
                    "SELECT id, slug, name, description, status, classification, context_links, created_at "
                    "FROM projects WHERE owner_id = :uid OR owner_id IS NULL ORDER BY created_at DESC"
                ),
                {"uid": x_user_id},
            ).mappings().all()
        else:
            rows = db.execute(
                text(
                    "SELECT id, slug, name, description, status, classification, context_links, created_at "
                    "FROM projects ORDER BY created_at DESC"
                )
            ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/projects", status_code=201)
def create_project(payload: ProjectCreate, x_user_id: Optional[UUID] = Header(default=None)):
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
                "owner_id": x_user_id,
                "context_links": json.dumps([l.model_dump() for l in payload.context_links]),
            },
        ).mappings().first()
        db.commit()
        return dict(row)


@app.put("/api/v1/projects/{project_id}/links")
def update_project_links(project_id: UUID, payload: ProjectLinksUpdate):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "UPDATE projects SET context_links = CAST(:links AS jsonb), updated_at = NOW() "
                "WHERE id = :id RETURNING id, slug, name, context_links"
            ),
            {"id": project_id, "links": json.dumps([l.model_dump() for l in payload.context_links])},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Project tidak ditemukan")
        db.commit()
        return dict(row)


@app.delete("/api/v1/projects/{project_id}")
def delete_project(project_id: UUID):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM projects WHERE id = :id RETURNING id"), {"id": project_id}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Project tidak ditemukan")
        db.commit()
        return {"deleted": str(project_id)}


# ---------------- Records ----------------
@app.get("/api/v1/records")
def list_records(project_id: Optional[UUID] = None, category: Optional[str] = None):
    query = (
        "SELECT id, project_id, category, title, content_md, status, classification, "
        "actor_type, source_type, source_ref, occurred_at, recorded_at FROM records WHERE 1=1"
    )
    params = {}
    if project_id:
        query += " AND project_id = :project_id"
        params["project_id"] = project_id
    if category:
        query += " AND category = :category"
        params["category"] = category
    query += " ORDER BY occurred_at DESC LIMIT 100"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/records", status_code=201)
def create_record(payload: RecordCreate):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO records (project_id, category, title, content_md, classification, actor_type, source_type, source_ref) "
                "VALUES (:project_id, :category, :title, :content_md, :classification, :actor_type, :source_type, :source_ref) "
                "RETURNING id, project_id, category, title, content_md, classification, actor_type, occurred_at, recorded_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        db.commit()
        return dict(row)


@app.put("/api/v1/records/{record_id}")
def update_record(record_id: UUID, payload: RecordUpdate):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = record_id
    with SessionLocal() as db:
        row = db.execute(
            text(
                f"UPDATE records SET {set_clause}, updated_at = NOW() WHERE id = :id "
                "RETURNING id, project_id, category, title, content_md, classification, actor_type, updated_at"
            ),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Record tidak ditemukan")
        db.commit()
        return dict(row)


@app.delete("/api/v1/records/{record_id}")
def delete_record(record_id: UUID):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM records WHERE id = :id RETURNING id"), {"id": record_id}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Record tidak ditemukan")
        db.commit()
        return {"deleted": str(record_id)}


# ---------------- Knowledge & Standup ----------------
@app.post("/api/v1/knowledge/daily-summary")
def create_daily_summary(payload: DailySummaryRequest):
    with SessionLocal() as db:
        return generate_daily_summary(db, payload.project_id, payload.summary_date)


@app.get("/api/v1/knowledge/daily-summary")
def list_daily_summaries(project_id: Optional[UUID] = None):
    query = "SELECT id, project_id, summary_date, content_md, created_at FROM daily_summaries WHERE 1=1"
    params = {}
    if project_id:
        query += " AND project_id = :project_id"
        params["project_id"] = project_id
    query += " ORDER BY summary_date DESC LIMIT 30"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/knowledge/standup")
def generate_standup_report(payload: StandupRequest):
    target_date = payload.summary_date or datetime.now(WIB).date()
    sql = (
        "SELECT r.category, r.title, r.actor_type, r.occurred_at, p.name AS project_name "
        "FROM records r JOIN projects p ON p.id = r.project_id "
        "WHERE DATE(r.occurred_at AT TIME ZONE 'Asia/Jakarta') = :d "
        "AND r.classification NOT IN ('secret', 'confidential')"
    )
    params: dict = {"d": target_date}
    if payload.project_id:
        sql += " AND r.project_id = :pid"
        params["pid"] = payload.project_id
    sql += " ORDER BY r.occurred_at ASC"

    with SessionLocal() as db:
        rows = db.execute(text(sql), params).mappings().all()
        if not rows:
            # Fallback to latest 5 records so user always gets a useful standup template
            rows = db.execute(
                text(
                    "SELECT r.category, r.title, r.actor_type, r.occurred_at, p.name AS project_name "
                    "FROM records r JOIN projects p ON p.id = r.project_id "
                    "WHERE r.classification NOT IN ('secret', 'confidential') "
                    "ORDER BY r.occurred_at DESC LIMIT 5"
                )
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
def create_linkedin_draft(payload: LinkedInDraftRequest):
    with SessionLocal() as db:
        return generate_linkedin_draft(db, payload.project_id, payload.title)


@app.get("/api/v1/linkedin/drafts")
def list_linkedin_drafts(project_id: Optional[UUID] = None):
    query = "SELECT id, project_id, title, draft_md, status, created_at FROM linkedin_drafts WHERE 1=1"
    params = {}
    if project_id:
        query += " AND project_id = :project_id"
        params["project_id"] = project_id
    query += " ORDER BY created_at DESC LIMIT 30"
    with SessionLocal() as db:
        rows = db.execute(text(query), params).mappings().all()
        return {"items": [dict(r) for r in rows]}


# ---------------- Search & Smart Mascot Chat ----------------
@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


@app.post("/api/v1/chat")
def chat_with_siki(payload: ChatRequest):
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
        proj_count = db.execute(text("SELECT COUNT(*) FROM projects")).scalar() or 0
        rec_count = db.execute(text("SELECT COUNT(*) FROM records")).scalar() or 0
        matches = search_records(db, q, include_sensitive=False)

        # Smart token fallback for natural questions (e.g. "workflow n8n distributor id")
        if not matches:
            tokens = [t for t in q.replace("?", "").split() if len(t) >= 3]
            stop = {"apa", "aja", "yang", "dan", "dari", "untuk", "berapa", "bagaimana", "dimana", "siapa", "nya", "ada", "saya", "aku"}
            keywords = [t for t in tokens if t.lower() not in stop]
            seen_ids = set()
            for kw in keywords[:3]:
                for m in search_records(db, kw, include_sensitive=False):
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
                actor = "🤖 MCP" if m.get("actor_type") == "trusted_agent" else "👤 Manual"
                block = f"• [{m['category']}] {m['title']} ({wib_time} • {actor})"
                if snippet:
                    block += f"\n   ↳ {snippet}"
                blocks.append(block)
            return {"reply": f"{prefix}Aku menemukan {len(matches)} catatan relevan:\n" + "\n".join(blocks)}

        if any(w in q.lower() for w in ["project", "proyek", "record", "catatan", "ringkas", "status", "apa"]):
            recent = db.execute(
                text(
                    "SELECT category, title, actor_type, occurred_at FROM records "
                    "WHERE classification NOT IN ('secret', 'confidential') ORDER BY occurred_at DESC LIMIT 5"
                )
            ).mappings().all()
            if not recent:
                return {"reply": f"{prefix}Saat ini ada {proj_count} project dan belum ada record yang tersimpan."}
            bullets = "\n".join(
                f"• [{r['category']}] {r['title']} ({_format_wib(r['occurred_at'])})" for r in recent
            )
            return {"reply": f"{prefix}Kamu punya {proj_count} project dan {rec_count} record. Ini aktivitas terbarumu:\n{bullets}"}

        return {"reply": f"{prefix}Belum ada catatan tentang \"{q}\" di SIKI. Coba buat record baru di menu Workspace!"}


# ---------------- Auth ----------------
@app.post("/api/v1/auth/register", status_code=201)
def register(payload: RegisterRequest):
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password minimal 6 karakter")
    pw_hash = _hash_password(payload.password)
    with SessionLocal() as db:
        existing = db.execute(
            text("SELECT id FROM users WHERE username = :u OR email = :e"),
            {"u": payload.username, "e": payload.email},
        ).first()
        if existing:
            raise HTTPException(status_code=409, detail="Username atau email sudah terdaftar")
        row = db.execute(
            text(
                "INSERT INTO users (username, email, password_hash) "
                "VALUES (:u, :e, :p) RETURNING id, username, email, created_at"
            ),
            {"u": payload.username, "e": payload.email, "p": pw_hash},
        ).mappings().first()
        db.commit()
        return {"user": dict(row), "token": secrets.token_urlsafe(32)}


@app.post("/api/v1/auth/login")
def login(payload: LoginRequest):
    with SessionLocal() as db:
        row = db.execute(
            text("SELECT id, username, email, password_hash FROM users WHERE username = :u OR email = :u"),
            {"u": payload.username},
        ).mappings().first()
        if not row or not _verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Username atau password salah")
        return {
            "user": {"id": str(row["id"]), "username": row["username"], "email": row["email"]},
            "token": secrets.token_urlsafe(32),
        }


# ---------------- Travel Itinerary ----------------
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


@app.get("/api/v1/itinerary")
def list_itinerary(trip_name: Optional[str] = None):
    query = (
        "SELECT id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at "
        "FROM itineraries WHERE 1=1"
    )
    params = {}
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
def create_itinerary_item(payload: ItineraryCreate):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO itineraries (trip_name, day_number, time_slot, activity, location, category, notes, budget) "
                "VALUES (:trip_name, :day_number, :time_slot, :activity, :location, :category, :notes, :budget) "
                "RETURNING id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        db.commit()
        d = dict(row)
        d["budget"] = float(d["budget"] or 0)
        return d


@app.put("/api/v1/itinerary/{item_id}")
def update_itinerary_item(item_id: UUID, payload: ItineraryUpdate):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada field yang diubah")
    set_clause = ", ".join(f"{k} = :{k}" for k in updates)
    updates["id"] = item_id
    with SessionLocal() as db:
        row = db.execute(
            text(
                f"UPDATE itineraries SET {set_clause} WHERE id = :id "
                "RETURNING id, trip_name, day_number, time_slot, activity, location, category, notes, budget, status, created_at"
            ),
            updates,
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Item itinerary tidak ditemukan")
        db.commit()
        d = dict(row)
        d["budget"] = float(d["budget"] or 0)
        return d


@app.delete("/api/v1/itinerary/{item_id}")
def delete_itinerary_item(item_id: UUID):
    with SessionLocal() as db:
        res = db.execute(text("DELETE FROM itineraries WHERE id = :id RETURNING id"), {"id": item_id}).first()
        if not res:
            raise HTTPException(status_code=404, detail="Item itinerary tidak ditemukan")
        db.commit()
        return {"deleted": str(item_id)}
