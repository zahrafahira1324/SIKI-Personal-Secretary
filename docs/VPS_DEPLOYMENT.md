# SIKI — VPS Deployment & Operations Guide

## 1. Full Stack Docker Compose
Start the entire stack (PostgreSQL + Backend + Frontend):
```bash
docker compose --profile full up -d --build
```
Run Alembic migrations inside the backend container:
```bash
docker compose exec siki-backend alembic upgrade head
```

## 2. Environment Variables (`.env`)
- `SIKI_DB_PASSWORD`: Strong random password for PostgreSQL.
- `SIKI_JWT_SECRET`: High-entropy secret (`openssl rand -hex 32`).
- `SIKI_MCP_TOKEN`: Dedicated bearer token for MCP server access.
- `SIKI_CORS_ORIGINS`: Comma-separated allowed origins (e.g. `https://siki.yourdomain.com`).
- `NEXT_PUBLIC_API_URL`: Public HTTPS API URL (e.g. `https://api.siki.yourdomain.com` or `https://siki.yourdomain.com/api`).

## 3. Reverse Proxy & TLS (Caddy Example)
```caddyfile
siki.yourdomain.com {
    reverse_proxy 127.0.0.1:3001
}

api.siki.yourdomain.com {
    reverse_proxy 127.0.0.1:8000
}
```
Caddy automatically provisions and renews Let's Encrypt TLS certificates.

## 4. Automated Backup Schedule
Run daily timestamped backups (`pg_dump -Fc`) via cron:
```cron
0 2 * * * docker exec siki-postgres pg_dump -U siki_user -d siki_db -Fc > /opt/siki/backups/siki_$(date +\%Y\%m\%d_\%H\%M\%S).dump
```
Verify restores periodically against an isolated test database (`siki_restore_test`), never overwriting production `siki_db`.
