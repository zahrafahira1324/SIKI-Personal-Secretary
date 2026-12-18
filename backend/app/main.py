import hashlib
import os
import secrets
from datetime import date
from typing import Optional
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text

from app.db import SessionLocal, check_db_connection
from app.knowledge import generate_daily_summary
from app.linkedin import generate_linkedin_draft
from app.rag import search_records

app = FastAPI(title="SIKI Backend API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProjectCreate(BaseModel):
    slug: str
    name: str
    description: Optional[str] = None
    classification: str = "internal"


class RecordCreate(BaseModel):
    project_id: UUID
    category: str
    title: str
    content_md: str
    classification: str = "internal"
    actor_type: str = "owner"
    source_type: str = "manual"
    source_ref: Optional[str] = None


@app.get("/health")
def health():
    try:
        db_ok = check_db_connection()
        return {"status": "ok", "database": "connected" if db_ok else "error"}
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {exc}")


@app.get("/api/v1/projects")
def list_projects():
    with SessionLocal() as db:
        rows = db.execute(
            text("SELECT id, slug, name, description, status, classification, created_at FROM projects ORDER BY created_at DESC")
        ).mappings().all()
        return {"items": [dict(r) for r in rows]}


@app.post("/api/v1/projects", status_code=201)
def create_project(payload: ProjectCreate):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO projects (slug, name, description, classification) "
                "VALUES (:slug, :name, :description, :classification) "
                "RETURNING id, slug, name, status, classification, created_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        db.commit()
        return dict(row)


class DailySummaryRequest(BaseModel):
    project_id: UUID
    summary_date: date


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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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


class LinkedInDraftRequest(BaseModel):
    project_id: UUID
    title: str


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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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


@app.get("/api/v1/records")
def list_records(project_id: Optional[UUID] = None, category: Optional[str] = None):
    query = "SELECT id, project_id, category, title, status, classification, actor_type, occurred_at, recorded_at FROM records WHERE 1=1"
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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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


class LinkedInDraftRequest(BaseModel):
    project_id: UUID
    title: str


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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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


@app.post("/api/v1/records", status_code=201)
def create_record(payload: RecordCreate):
    with SessionLocal() as db:
        row = db.execute(
            text(
                "INSERT INTO records (project_id, category, title, content_md, classification, actor_type, source_type, source_ref) "
                "VALUES (:project_id, :category, :title, :content_md, :classification, :actor_type, :source_type, :source_ref) "
                "RETURNING id, project_id, category, title, classification, occurred_at, recorded_at"
            ),
            payload.model_dump(),
        ).mappings().first()
        db.commit()
        return dict(row)


class DailySummaryRequest(BaseModel):
    project_id: UUID
    summary_date: date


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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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


class LinkedInDraftRequest(BaseModel):
    project_id: UUID
    title: str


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


@app.get("/api/v1/search")
def search(q: str, project_id: Optional[UUID] = None, include_sensitive: bool = False):
    with SessionLocal() as db:
        return {"items": search_records(db, q, project_id, include_sensitive)}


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


class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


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
