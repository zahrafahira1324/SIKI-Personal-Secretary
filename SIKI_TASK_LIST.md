# SIKI — Master Task List (Phase 0 to Production)

> **Dokumen:** `SIKI_TASK_LIST.md`  
> **Versi:** 0.1.0  
> **Status:** Draft master backlog untuk owner review  
> **Workspace:** `C:\Fakhirah\SIKI-Personalized-Secretary`  
> **Terakhir diperbarui:** 2026-12-17  
> **Pasangan dokumen:** `SIKI_PRD.md`

---

## 0. Cara Menggunakan Task List

### 0.1 Status task

Gunakan status berikut secara konsisten:

- `[ ] NOT STARTED` — belum dikerjakan.
- `[~] IN PROGRESS` — sedang dikerjakan dalam scope yang disetujui.
- `[?] NEEDS REVIEW` — hasil menunggu review owner.
- `[x] APPROVED / DONE` — selesai dan disetujui owner.
- `[!] BLOCKED` — terblokir dependency, risiko, atau keputusan.
- `[-] DEFERRED` — sengaja ditunda.
- `[R] REVISE` — perlu revisi sebelum approval.

**Penting:** tanda selesai dari agent tidak otomatis berarti `APPROVED / DONE`. Hanya owner yang menetapkan approval.

### 0.2 Prioritas

- **P0:** keamanan, data integrity, fungsi inti, blocker.
- **P1:** fitur utama MVP.
- **P2:** peningkatan penting.
- **P3:** future/optional.

### 0.3 Aturan eksekusi

1. Kerjakan satu subphase dalam satu scope prompt.
2. Jangan menjalankan semua task sekaligus.
3. Agent wajib memeriksa kondisi repository sebelum mengubah file.
4. Jangan mengubah scope tanpa persetujuan.
5. Jangan melakukan destructive action pada Docker, database, volume, atau file.
6. Test, dokumentasi, dan changelog wajib diperbarui sebelum report.
7. Agent memberikan execution report; owner memberi Approve/Revise/Block.
8. Commit dilakukan hanya sesuai kebijakan repository dan setelah validasi/approval.
9. Jangan lanjut ke subphase berikutnya sebelum owner menginstruksikan.
10. Jika ada keputusan TBD, berhenti dan minta owner review; jangan memilih diam-diam.

### 0.4 Format execution report minimum

- Phase/subphase dan scope.
- Tujuan dan requirement yang dikerjakan.
- Kondisi awal yang diperiksa.
- File dibuat/diubah/dihapus.
- Perubahan implementasi.
- Command yang dijalankan.
- Test/validation dan hasil aktual.
- Screenshot/log/output relevan bila dibutuhkan.
- Security/data-integrity impact.
- Risiko dan keterbatasan.
- Dependency dan pending questions.
- Dokumentasi/changelog yang diperbarui.
- Pernyataan eksplisit bahwa tidak ada perubahan di luar scope.
- Rekomendasi status: Ready for Review / Blocked.

---

# 1. Roadmap Master

| Phase | Nama | Tujuan | Gate |
|---|---|---|---|
| 0 | Discovery & Preparation | Menyelesaikan requirement, environment, architecture, database design, dan governance | Owner approve Phase 0 |
| 1 | Database | Membangun database SIKI yang dedicated dan schema awal | Schema, migration, integrity tests approved |
| 2 | Backend | API, auth, permission, business logic, audit, search dasar | Backend API tests approved |
| 3 | Core UI | Dashboard, notes workspace, projects, knowledge, issues, settings | Core user journey UAT approved |
| 4 | MCP | Integrasi agent dengan permission, idempotency, audit | MCP contract/security tests approved |
| 5 | Knowledge Processing | Summary, document ingestion, provenance, documentation drafts | Processing pipeline validated |
| 6 | LinkedIn | Source-backed ideas and draft workflow | Manual review and data-safety approved |
| 7 | RAG | Semantic search and grounded question answering | Retrieval evaluation approved |
| 8 | Testing & Hardening | E2E, security, performance, recovery, UAT | Release candidate approved |
| 9 | Deployment & Operations | Production deployment, backup, monitoring, runbook | Production sign-off |

---

# 2. PHASE 0 — DISCOVERY, GOVERNANCE, REQUIREMENTS & DESIGN

**Tujuan:** menyiapkan baseline produk dan keputusan teknis agar implementasi tidak dimulai berdasarkan asumsi.

**Status saat dokumen dibuat:** Phase 0.1 telah disetujui; Phase 0.2 masih menunggu targeted verification/final approval. DEC-003 telah dicatat sebagai owner-approved principle.

## 0.1 — Project Bootstrap & Development Governance

**Status:** APPROVED (berdasarkan review sebelumnya)  
**Prioritas:** P0

### 0.1.1 Repository and workspace baseline
- [x] Pastikan folder workspace SIKI dikenali.
- [x] Pastikan repository GitHub private sudah dibuat.
- [x] Dokumentasikan bahwa repository remote awalnya kosong.
- [x] Dokumentasikan bahwa local `.git` dan remote belum diinisialisasi pada saat audit awal.
- [x] Jangan melakukan Git init/remote/commit/push tanpa scope terpisah.
- [x] Buat README baseline.
- [x] Buat `.gitignore`.
- [x] Periksa `.gitignore` agar source SQL/migration tidak ter-exclude secara tidak sengaja.
- [x] Gunakan pola ignore spesifik untuk backup/dump, local database, dan data runtime.

### 0.1.2 Governance documentation
- [x] Buat `docs/PROJECT_GOVERNANCE.md`.
- [x] Definisikan pola subphase kecil.
- [x] Definisikan execution report.
- [x] Definisikan approval status Approve/Revise/Block.
- [x] Definisikan kewajiban testing dan dokumentasi.
- [x] Definisikan larangan scope creep dan destructive action tanpa approval.
- [x] Definisikan owner sebagai final decision maker.

### 0.1.3 Roadmap and decision tracking
- [x] Buat `docs/DEVELOPMENT_ROADMAP.md`.
- [x] Buat `docs/DECISION_LOG.md`.
- [x] Buat `docs/PROJECT_STATUS.md`.
- [x] Buat `docs/CHANGELOG.md`.
- [x] Buat placeholder `docs/MASTER_SPECIFICATION.md`.
- [x] Pisahkan Phase 0 preparation dari product implementation phases.

### 0.1.4 Phase 0.1 finalization
- [x] Review koreksi `.gitignore`.
- [x] Review dokumentasi bootstrap/governance.
- [x] Catat approval Phase 0.1.
- [x] Update status project.
- [x] Stop setelah report dan approval.

**Deliverables:** README, `.gitignore`, governance, roadmap, decision log, project status, changelog, master specification placeholder.

**Acceptance criteria:**
- Governance menjelaskan review setiap subphase.
- `.gitignore` tidak mengabaikan file SQL source yang sah.
- Tidak ada instalasi/configuration/database mutation yang dilakukan.
- Status approval Phase 0.1 terdokumentasi.

---

## 0.2 — Environment Audit & Targeted Verification

**Status:** NEEDS FINAL REVIEW  
**Prioritas:** P0  
**Mode:** Read-only; tidak boleh mengubah environment.

### 0.2.1 OS and hardware audit
- [x] Identifikasi versi Windows dan edition.
- [x] Identifikasi arsitektur 64-bit.
- [x] Identifikasi CPU/core/thread.
- [x] Identifikasi total RAM dan available RAM saat audit.
- [x] Identifikasi storage dan free space.
- [ ] Catat tanggal/waktu pengambilan data.
- [ ] Bedakan angka historical audit dengan kondisi runtime terbaru.

### 0.2.2 Runtime audit
- [x] Periksa Python versions.
- [x] Periksa pip.
- [x] Periksa Python launcher dan PATH.
- [x] Periksa Node.js.
- [x] Periksa npm.
- [x] Periksa package manager lain jika ada.
- [ ] Telusuri command Python/Node yang menghasilkan exit code 1.
- [ ] Jalankan verifikasi command secara terpisah agar error diketahui.
- [ ] Catat executable path dan output aktual.
- [ ] Jangan install/upgrade runtime.

### 0.2.3 Docker and WSL2 inventory
- [x] Identifikasi Docker version.
- [x] Identifikasi Docker Compose version.
- [x] Identifikasi status WSL2.
- [x] Catat jumlah container running/exited.
- [x] Catat image dan volume count.
- [ ] Inventaris seluruh container: name, image, status, ports.
- [ ] Catat project/container ownership jika dapat dipastikan.
- [ ] Catat network mapping.
- [ ] Catat volume mapping.
- [ ] Jangan stop/remove/restart/prune apa pun.
- [ ] Jangan expose environment variables/secrets.

### 0.2.4 PostgreSQL and Adminer verification
- [x] Identifikasi container PostgreSQL yang terdeteksi.
- [x] Catat host port mapping yang dilaporkan.
- [x] Identifikasi Adminer container dan host port.
- [ ] Verifikasi container ID/name/image/status untuk tiap PostgreSQL.
- [ ] Verifikasi mount/volume mapping tanpa membaca data sensitif.
- [ ] Verifikasi network membership.
- [ ] Verifikasi apakah Adminer berada pada network yang sama dengan DB yang relevan.
- [ ] Jelaskan hostname yang mungkin digunakan antar-container berdasarkan network evidence.
- [ ] Jangan login ke database.
- [ ] Jangan menampilkan password, env secrets, atau connection strings.
- [ ] Jangan menyimpulkan konektivitas DB berhasil tanpa test yang diizinkan.
- [ ] Jangan mengubah konfigurasi atau membuat database.

### 0.2.5 Ports and resource audit
- [x] Catat port yang occupied/free pada saat audit.
- [ ] Periksa RAM current usage.
- [ ] Identifikasi top 10 process berdasarkan RAM jika aman.
- [ ] Catat Docker/WSL2 resource usage yang dapat diamati.
- [ ] Catat keterbatasan resource.
- [ ] Jangan kill process atau mengubah resource limit.

### 0.2.6 Report and decision update
- [x] Buat `docs/ENVIRONMENT_AUDIT.md`.
- [x] Update `PROJECT_STATUS.md`.
- [x] Update `CHANGELOG.md`.
- [x] Catat DEC-003 sebagai Approved (Owner — Phase 0.2).
- [ ] Tambahkan hasil targeted verification.
- [ ] Pastikan tidak ada credential atau secret dalam dokumen.
- [ ] Catat temuan yang belum dapat dipastikan.
- [ ] Submit final execution report.
- [ ] Tunggu owner approval Phase 0.2.

**Deliverables:** `ENVIRONMENT_AUDIT.md`, updated status/changelog, targeted verification report, DEC-003 entry.

**Acceptance criteria:**
- Penyebab exit code 1 diketahui atau dicatat sebagai unresolved dengan bukti.
- Inventaris container/port/network/volume cukup untuk menghindari gangguan proyek lain.
- RAM constraint terdokumentasi.
- Tidak ada perubahan environment.
- Owner memberikan Approve/Revise/Block.

---

## 0.3 — Product Discovery & Detailed Requirements

**Status:** PROPOSED — perlu owner review  
**Prioritas:** P0

### 0.3.1 Product vision and problem definition
- [ ] Finalisasi problem statement.
- [ ] Finalisasi product vision dan value proposition.
- [ ] Definisikan prinsip local-first.
- [ ] Definisikan hubungan web UI, database, MCP, dan AI agents.
- [ ] Definisikan apa yang tidak akan dilakukan SIKI.
- [ ] Definisikan batas antara personal workspace dan company/work projects.

### 0.3.2 User and permission requirements
- [ ] Definisikan Owner persona.
- [ ] Definisikan Trusted AI Agent persona.
- [ ] Tentukan apakah read-only collaborator diperlukan pada MVP.
- [ ] Definisikan owner-only operations.
- [ ] Definisikan trusted-agent create permissions.
- [ ] Definisikan sensitive update/delete approval.
- [ ] Definisikan project-level access boundary.
- [ ] Definisikan agent revocation behavior.

### 0.3.3 Information taxonomy
- [ ] Finalisasi kategori record: requirement, correction, analysis, proposal, decision, implementation, test, issue, pending, summary.
- [ ] Finalisasi status record.
- [ ] Definisikan source types.
- [ ] Definisikan actor types.
- [ ] Definisikan classification: public/internal/confidential/secret/personal.
- [ ] Definisikan timestamp semantics: occurred_at vs recorded_at.
- [ ] Definisikan source reference format.
- [ ] Definisikan duplicate/idempotency rules.

### 0.3.4 Module requirements
- [ ] Dashboard.
- [ ] Workspace/Notes.
- [ ] Projects.
- [ ] Knowledge.
- [ ] Issues.
- [ ] Documentation.
- [ ] LinkedIn.
- [ ] Search.
- [ ] Settings/security.
- [ ] MCP interface.
- [ ] Future RAG.

### 0.3.5 User journeys and workflows
- [ ] Manual note capture flow.
- [ ] MCP activity capture flow.
- [ ] Daily summary flow.
- [ ] Project context retrieval flow.
- [ ] Decision proposal and approval flow.
- [ ] Issue investigation flow.
- [ ] Documentation draft flow.
- [ ] LinkedIn draft flow.
- [ ] Agent onboarding/revocation flow.

### 0.3.6 Acceptance and scope
- [ ] Tetapkan MVP P0/P1 scope.
- [ ] Tetapkan out-of-scope.
- [ ] Definisikan product-level acceptance criteria.
- [ ] Definisikan UAT scenarios.
- [ ] Definisikan success metrics.
- [ ] Catat open questions dan change control.

**Deliverables:** `docs/PRD.md` atau link/rujukan ke PRD ini, `docs/REQUIREMENTS.md`, user journey diagrams, acceptance criteria.

**Acceptance criteria:**
- Problem, user, scope, non-goals, workflow, permission, dan data classification jelas.
- Requirement tidak saling bertentangan.
- Semua TBD ditandai.
- Owner menyetujui requirement baseline.

---

## 0.4 — System Architecture & Technology Decision

**Status:** PROPOSED — perlu owner review  
**Prioritas:** P0

### 0.4.1 Architecture options
- [ ] Bandingkan monolith modular vs multi-service.
- [ ] Bandingkan frontend/backend deployment pattern.
- [ ] Tentukan batas backend API dan MCP server.
- [ ] Tentukan apakah worker diperlukan sejak MVP atau ditambahkan kemudian.
- [ ] Tentukan local development topology.
- [ ] Tentukan future production topology.
- [ ] Buat context diagram.
- [ ] Buat container/component diagram.
- [ ] Buat data-flow diagram.

### 0.4.2 Technology evaluation
- [ ] Evaluasi frontend framework.
- [ ] Evaluasi backend framework/runtime.
- [ ] Evaluasi API style.
- [ ] Evaluasi schema validation.
- [ ] Evaluasi ORM/query layer.
- [ ] Evaluasi migration tool.
- [ ] Evaluasi auth/session approach.
- [ ] Evaluasi rich-text/Markdown editor.
- [ ] Evaluasi MCP SDK/runtime/transport.
- [ ] Evaluasi background worker/queue.
- [ ] Evaluasi document parsing libraries.
- [ ] Evaluasi logging/observability.
- [ ] Evaluasi test frameworks.
- [ ] Evaluasi deployment tooling.

### 0.4.3 Security architecture
- [ ] Buat threat model awal.
- [ ] Definisikan trust boundaries.
- [ ] Definisikan agent authentication.
- [ ] Definisikan authorization model.
- [ ] Definisikan secret storage.
- [ ] Definisikan audit logging.
- [ ] Definisikan data classification enforcement.
- [ ] Definisikan backup encryption.
- [ ] Definisikan external AI data transfer policy.

### 0.4.4 Resource and operations design
- [ ] Buat resource budget untuk laptop 16 GB RAM.
- [ ] Tentukan service minimum untuk MVP.
- [ ] Hindari menjalankan service berat yang belum diperlukan.
- [ ] Rancang isolated Docker network.
- [ ] Rancang port allocation setelah audit terbaru.
- [ ] Rancang health checks.
- [ ] Rancang backup/restore flow.
- [ ] Rancang dev/test/prod separation.

### 0.4.5 Architecture decision records
- [ ] Buat ADR untuk frontend/backend.
- [ ] Buat ADR untuk database/version/volume.
- [ ] Buat ADR untuk auth.
- [ ] Buat ADR untuk MCP transport/security.
- [ ] Buat ADR untuk storage.
- [ ] Buat ADR untuk search/RAG (boleh deferred).
- [ ] Catat trade-offs dan rejected alternatives.
- [ ] Minta owner approval untuk keputusan berdampak besar.

**Deliverables:** `docs/ARCHITECTURE.md`, ADRs, architecture diagrams, technology comparison.

**Acceptance criteria:**
- Setiap komponen punya tanggung jawab jelas.
- Batas trust dan aliran data jelas.
- Resource budget realistis.
- Tidak ada ketergantungan pada container proyek lain.
- Keputusan teknis mendapat owner approval.

---

## 0.5 — Database Design & Data Lifecycle

**Status:** PROPOSED — prinsip isolasi DB sudah approved; desain detail belum  
**Prioritas:** P0

### 0.5.1 Database topology
- [ ] Konfirmasi dedicated PostgreSQL instance/container SIKI.
- [ ] Konfirmasi database name.
- [ ] Konfirmasi volume dedicated.
- [ ] Konfirmasi credential dedicated.
- [ ] Konfirmasi internal Docker network dedicated.
- [ ] Tentukan port mapping tanpa bentrok.
- [ ] Tentukan PostgreSQL version.
- [ ] Tentukan resource limits setelah resource audit.
- [ ] Definisikan backup path dan retention.
- [ ] Pastikan tidak ada dependency ke Allure database/container.

### 0.5.2 Entity relationship design
- [ ] Model users/owner.
- [ ] Model projects.
- [ ] Model agents/credentials.
- [ ] Model notes/knowledge items.
- [ ] Model decisions and decision history.
- [ ] Model issues.
- [ ] Model documents.
- [ ] Model daily summaries.
- [ ] Model tags and relations.
- [ ] Model audit logs.
- [ ] Model attachments/source references.
- [ ] Rancang future chunk/embedding schema secara konseptual saja bila belum implement.

### 0.5.3 Data constraints and indexes
- [ ] Tentukan primary key strategy.
- [ ] Definisikan foreign keys.
- [ ] Definisikan unique constraints.
- [ ] Definisikan idempotency key constraints.
- [ ] Tentukan index untuk project/status/type/date.
- [ ] Tentukan full-text search index approach.
- [ ] Definisikan cascade/restrict behavior.
- [ ] Definisikan archive/delete strategy.
- [ ] Definisikan transaction boundaries.

### 0.5.4 Data lifecycle and privacy
- [ ] Definisikan retention per record type.
- [ ] Definisikan archive semantics.
- [ ] Definisikan deletion approval.
- [ ] Definisikan export/import.
- [ ] Definisikan data classification fields.
- [ ] Definisikan source reference retention.
- [ ] Definisikan backup/restore expectations.
- [ ] Definisikan data sanitization for test.

### 0.5.5 Database design review
- [ ] Buat ERD.
- [ ] Buat data dictionary.
- [ ] Buat migration plan.
- [ ] Buat seed strategy untuk development.
- [ ] Review indexes and constraints.
- [ ] Review privacy/access implications.
- [ ] Minta owner approval sebelum implementasi.

**Deliverables:** ERD, data dictionary, migration design, DB ADR, backup/recovery design.

**Acceptance criteria:**
- Isolasi DB/volume/credential terjamin di desain.
- Relasi dan constraint terdokumentasi.
- Data lifecycle jelas.
- Schema disetujui owner sebelum Phase 1.

---

## 0.6 — Phase 0 Consolidation & Implementation Readiness Gate

**Status:** NOT STARTED  
**Prioritas:** P0

- [ ] Review Phase 0.1 final approval.
- [ ] Review Phase 0.2 final audit approval.
- [ ] Review PRD and requirements.
- [ ] Review architecture and ADRs.
- [ ] Review ERD/data dictionary.
- [ ] Review security and data classification.
- [ ] Review local resource and port plan.
- [ ] Review implementation order and dependencies.
- [ ] Review MVP vs deferred scope.
- [ ] Review testing strategy.
- [ ] Review deployment/backup direction.
- [ ] Consolidate all open questions.
- [ ] Update `PROJECT_STATUS.md`.
- [ ] Update `DEVELOPMENT_ROADMAP.md`.
- [ ] Update `DECISION_LOG.md`.
- [ ] Update `CHANGELOG.md`.
- [ ] Produce Phase 0 final report.
- [ ] Owner selects Approve / Revise / Block.

**Gate:** Phase 1 tidak boleh dimulai sebelum Phase 0 mendapat explicit owner approval.

---

# 3. PHASE 1 — DATABASE IMPLEMENTATION

**Tujuan:** membangun dedicated SIKI PostgreSQL stack dan schema awal sesuai desain yang disetujui.

**Preconditions:**
- Phase 0 approved.
- DEC-003 details approved.
- Port/network/volume/resource plan approved.
- Backup and credential handling plan approved.

## 1.1 — Database Stack Preparation
- [ ] Re-check Docker status immediately before changes.
- [ ] Re-check port availability.
- [ ] Re-check available RAM/disk.
- [ ] Create SIKI-specific Docker Compose definition.
- [ ] Define dedicated PostgreSQL service.
- [ ] Define dedicated persistent volume.
- [ ] Define dedicated internal network.
- [ ] Define health check.
- [ ] Define resource limits if approved.
- [ ] Define env file template without real secrets.
- [ ] Add sensitive env files to `.gitignore`.
- [ ] Document container/volume/network naming.
- [ ] Review compose file before starting services.
- [ ] Obtain explicit owner approval to create resources.

## 1.2 — Dedicated Database Provisioning
- [ ] Create SIKI PostgreSQL container only after approval.
- [ ] Create dedicated database.
- [ ] Create least-privilege application role.
- [ ] Create separate admin/maintenance role if required.
- [ ] Generate credentials using approved secure method.
- [ ] Store credentials outside repository.
- [ ] Verify container health.
- [ ] Verify DB connection from SIKI network.
- [ ] Verify no connection to other project DB is configured.
- [ ] Record safe metadata only; never log secrets.

## 1.3 — Schema and Migration Baseline
- [ ] Initialize migration framework.
- [ ] Create initial schema migration.
- [ ] Create users/owner table.
- [ ] Create projects table.
- [ ] Create agents/credential metadata table.
- [ ] Create notes/knowledge table.
- [ ] Create decisions/history table.
- [ ] Create issues table.
- [ ] Create tags/relations tables.
- [ ] Create audit log table.
- [ ] Create source reference/attachment metadata.
- [ ] Add constraints and indexes.
- [ ] Add timestamps and archive fields.
- [ ] Add idempotency support.
- [ ] Review migration SQL.
- [ ] Run migration on clean SIKI test DB.
- [ ] Verify schema and constraints.

## 1.4 — Seed, Backup, and Restore Foundation
- [ ] Create non-sensitive development seed data.
- [ ] Ensure seed data is deterministic.
- [ ] Define backup command/script.
- [ ] Define backup destination and retention.
- [ ] Define encryption mechanism.
- [ ] Create first backup.
- [ ] Restore backup into isolated test database.
- [ ] Compare record counts and representative records.
- [ ] Document restore result.
- [ ] Test migration from prior schema version.
- [ ] Document rollback/recovery steps.

## 1.5 — Database Integrity and Handover
- [ ] Test foreign key enforcement.
- [ ] Test unique/idempotency constraints.
- [ ] Test transaction rollback.
- [ ] Test archive behavior.
- [ ] Test backup integrity.
- [ ] Test least-privilege DB role.
- [ ] Verify secrets are absent from Git.
- [ ] Update ERD/data dictionary.
- [ ] Update database runbook.
- [ ] Update project status/changelog.
- [ ] Submit report and wait owner approval.

**Phase 1 Definition of Done:**
- Dedicated SIKI DB/container/volume/network exists.
- Migrations are repeatable.
- Schema constraints pass.
- Backup and restore tested.
- Existing project containers/data untouched.
- Owner approves.

---

# 4. PHASE 2 — BACKEND API & BUSINESS LOGIC

**Tujuan:** menyediakan backend yang aman dan konsisten untuk UI, MCP, dan worker.

## 2.1 — Backend Project Foundation
- [ ] Initialize backend project structure.
- [ ] Configure runtime and dependency management.
- [ ] Configure environment-based settings.
- [ ] Configure typed configuration validation.
- [ ] Configure database connection pool.
- [ ] Configure migration integration.
- [ ] Configure structured logging.
- [ ] Configure request correlation IDs.
- [ ] Configure centralized error handling.
- [ ] Configure health/readiness endpoints.
- [ ] Configure lint/format/type checks.
- [ ] Add backend README and local run instructions.

## 2.2 — Authentication and Session
- [ ] Implement owner authentication.
- [ ] Implement secure password hashing or approved auth provider.
- [ ] Implement login validation and generic errors.
- [ ] Implement logout.
- [ ] Implement session expiry.
- [ ] Implement secure cookie/session settings.
- [ ] Implement CSRF protection where applicable.
- [ ] Implement login rate limiting.
- [ ] Implement password reset/recovery policy if applicable.
- [ ] Test unauthorized access.
- [ ] Test session invalidation.
- [ ] Document auth configuration.

## 2.3 — Authorization and Agent Identity
- [ ] Implement owner role.
- [ ] Implement trusted agent identity.
- [ ] Implement permission scopes.
- [ ] Implement project-level authorization.
- [ ] Implement read/write separation.
- [ ] Implement owner-only approval actions.
- [ ] Implement sensitive-operation approval boundary.
- [ ] Implement agent credential hashing/fingerprint storage.
- [ ] Implement credential issue/revoke/rotate.
- [ ] Test revoked credential behavior.
- [ ] Test cross-project access denial.
- [ ] Add authorization audit events.

## 2.4 — Core Domain Services
- [ ] Implement project service.
- [ ] Implement note/activity service.
- [ ] Implement decision service.
- [ ] Implement issue service.
- [ ] Implement tag service.
- [ ] Implement record relation service.
- [ ] Implement daily summary service.
- [ ] Implement archive service.
- [ ] Implement source/provenance service.
- [ ] Implement transaction boundaries.
- [ ] Implement idempotency handling.
- [ ] Add domain-level validation.
- [ ] Add unit tests per service.

## 2.5 — REST/HTTP API
- [ ] Define API versioning convention.
- [ ] Define request/response schemas.
- [ ] Implement project endpoints.
- [ ] Implement notes/activity endpoints.
- [ ] Implement decisions endpoints.
- [ ] Implement issues endpoints.
- [ ] Implement tags/relations endpoints.
- [ ] Implement dashboard summary endpoint.
- [ ] Implement search endpoint.
- [ ] Implement settings/agent endpoints.
- [ ] Implement pagination.
- [ ] Implement sorting and filtering.
- [ ] Implement consistent error format.
- [ ] Generate API documentation.
- [ ] Add API integration tests.

## 2.6 — Audit, Validation, and Reliability
- [ ] Add audit event for create/update/archive/approval/revoke.
- [ ] Redact sensitive fields from logs.
- [ ] Add request size limits.
- [ ] Add rate limits to sensitive endpoints.
- [ ] Add timeout handling.
- [ ] Add database unavailable behavior.
- [ ] Add concurrency/version handling for edits.
- [ ] Test duplicate requests.
- [ ] Test partial failure and transaction rollback.
- [ ] Test validation edge cases.
- [ ] Review SQL injection and unsafe query patterns.

## 2.7 — Backend Review Gate
- [ ] Run unit tests.
- [ ] Run integration tests.
- [ ] Run type/lint/format checks.
- [ ] Review API docs.
- [ ] Review auth/permission tests.
- [ ] Review audit and log redaction.
- [ ] Update architecture/API docs.
- [ ] Update changelog/status.
- [ ] Submit execution report.
- [ ] Wait owner approval.

---

# 5. PHASE 3 — CORE UI / WEB APPLICATION

**Tujuan:** menghadirkan interface utama SIKI dengan visual identity dan workflow yang sudah disetujui.

## 3.1 — Frontend Foundation and Design System
- [ ] Initialize frontend project.
- [ ] Configure routing.
- [ ] Configure API client.
- [ ] Configure environment settings.
- [ ] Configure global error handling.
- [ ] Define rose-pink design tokens.
- [ ] Define light theme.
- [ ] Define dark theme.
- [ ] Define typography and spacing scale.
- [ ] Build buttons, inputs, badges, cards, dialogs, tabs.
- [ ] Build toast/notification component.
- [ ] Build loading skeleton and empty states.
- [ ] Build responsive layout primitives.
- [ ] Add accessibility baseline.
- [ ] Document design system.

## 3.2 — Application Shell and Navigation
- [ ] Build application shell.
- [ ] Build collapsible sidebar.
- [ ] Add Dashboard navigation.
- [ ] Add Workspace/Notes navigation.
- [ ] Add Projects navigation.
- [ ] Add Knowledge navigation.
- [ ] Add Issues navigation.
- [ ] Add Documentation navigation.
- [ ] Add LinkedIn navigation (may be placeholder until Phase 6).
- [ ] Add Settings navigation.
- [ ] Implement active route states.
- [ ] Implement responsive mobile navigation.
- [ ] Implement theme toggle.
- [ ] Add authenticated route protection.

## 3.3 — Dashboard
- [ ] Fetch actual project count.
- [ ] Fetch recent activity.
- [ ] Fetch pending decisions.
- [ ] Fetch open issues.
- [ ] Fetch recent summaries.
- [ ] Build dashboard cards.
- [ ] Build recent activity list.
- [ ] Build pending items panel.
- [ ] Add loading/empty/error states.
- [ ] Verify data is not hardcoded.
- [ ] Test dashboard responsive behavior.

## 3.4 — Notes Workspace
- [ ] Build three-column desktop layout.
- [ ] Build note list/navigation column.
- [ ] Build editor column.
- [ ] Build context/details column.
- [ ] Build responsive stacked/drawer layout.
- [ ] Implement create note.
- [ ] Implement edit note.
- [ ] Implement rich-text editor.
- [ ] Implement Markdown input/render support.
- [ ] Implement autosave debounce.
- [ ] Implement Saving/Saved/Error indicator.
- [ ] Handle concurrent/late save response.
- [ ] Implement project/type/status/tags metadata.
- [ ] Implement source and actor metadata display.
- [ ] Implement archive action.
- [ ] Implement unsaved-change handling.
- [ ] Test refresh-after-save.
- [ ] Test slow network and save failure.

## 3.5 — Projects, Knowledge, and Issues UI
- [ ] Build project list.
- [ ] Build create/edit project form.
- [ ] Build project overview.
- [ ] Build project activity timeline.
- [ ] Build project decisions section.
- [ ] Build project issues section.
- [ ] Build knowledge list.
- [ ] Build knowledge detail.
- [ ] Build source/provenance panel.
- [ ] Build issue list and filters.
- [ ] Build issue detail.
- [ ] Build issue status update.
- [ ] Build facts/hypotheses/resolution sections.
- [ ] Add permission-aware action visibility.
- [ ] Add empty/loading/error states.

## 3.6 — Search, Settings, and UI UAT
- [ ] Build global search input.
- [ ] Build search results page.
- [ ] Add filters.
- [ ] Build agent settings page.
- [ ] Build credential revoke flow.
- [ ] Build profile/session settings.
- [ ] Add confirmation dialog for sensitive actions.
- [ ] Test keyboard navigation.
- [ ] Test light/dark theme.
- [ ] Test desktop/tablet/mobile.
- [ ] Test screen sizes and overflow.
- [ ] Test critical owner journeys end-to-end.
- [ ] Update user guide.
- [ ] Submit report and wait owner approval.

---

# 6. PHASE 4 — MCP INTEGRATION

**Tujuan:** memungkinkan trusted AI agents mengirim dan mengambil konteks dengan kontrak yang aman.

## 4.1 — MCP Design and Contract
- [ ] Confirm MCP SDK/runtime.
- [ ] Confirm transport supported by intended clients.
- [ ] Define server identity and metadata.
- [ ] Define tool naming convention.
- [ ] Define tool input/output schemas.
- [ ] Define error taxonomy.
- [ ] Define auth handshake/credential approach.
- [ ] Define request size/time limits.
- [ ] Define correlation ID and idempotency contract.
- [ ] Document MCP threat model.
- [ ] Review contract with owner.

## 4.2 — MCP Server Foundation
- [ ] Create MCP server module/service.
- [ ] Implement initialization.
- [ ] Implement tool discovery.
- [ ] Implement authentication.
- [ ] Implement authorization middleware.
- [ ] Connect MCP tools to backend services (not direct uncontrolled DB writes).
- [ ] Implement structured logging.
- [ ] Implement graceful shutdown.
- [ ] Implement health/readiness.
- [ ] Add MCP protocol tests.

## 4.3 — Read Tools
- [ ] Implement `search_context`.
- [ ] Implement `get_project_context`.
- [ ] Implement `get_recent_activity`.
- [ ] Implement `get_decisions`.
- [ ] Implement `get_pending_items`.
- [ ] Implement `get_issue_context`.
- [ ] Implement `get_record` by stable ID.
- [ ] Add project and classification scope filters.
- [ ] Add result limits/pagination.
- [ ] Include source/status metadata in responses.
- [ ] Test permission filtering and no data leakage.

## 4.4 — Write Tools
- [ ] Implement `create_activity`.
- [ ] Implement `create_daily_summary`.
- [ ] Implement `create_note`.
- [ ] Implement `create_decision_proposal`.
- [ ] Implement `create_issue` if included in approved MVP.
- [ ] Validate required fields and enums.
- [ ] Enforce trusted-agent scope.
- [ ] Enforce idempotency.
- [ ] Prevent agent from self-approving decisions.
- [ ] Return created record ID and persisted status.
- [ ] Test invalid/duplicate/unauthorized writes.

## 4.5 — Approval, Audit, and Client Setup
- [ ] Implement approval request path for sensitive operations.
- [ ] Implement owner approval through UI/API.
- [ ] Implement delete/update sensitive action guard.
- [ ] Audit every MCP write.
- [ ] Redact credential and sensitive payload fields.
- [ ] Create agent onboarding instructions.
- [ ] Create Anti-Gravity MCP configuration guide.
- [ ] Create generic MCP client setup guide.
- [ ] Test credential revoke.
- [ ] Test credential rotation.
- [ ] Test retry and timeout behavior.

## 4.6 — MCP Acceptance Gate
- [ ] Test tool discovery from a real supported client.
- [ ] Test read tools.
- [ ] Test write tools.
- [ ] Test project isolation.
- [ ] Test authorization.
- [ ] Test duplicate request handling.
- [ ] Test audit trail.
- [ ] Test failure response.
- [ ] Update MCP documentation.
- [ ] Submit execution report and wait approval.

---

# 7. PHASE 5 — KNOWLEDGE PROCESSING & DOCUMENTATION

**Tujuan:** mengubah catatan dan sumber yang diizinkan menjadi knowledge yang konsisten, dapat ditelusuri, dan dapat dipakai ulang.

## 5.1 — Knowledge Normalization
- [ ] Finalize canonical record schema.
- [ ] Normalize category/type labels.
- [ ] Normalize statuses.
- [ ] Normalize timestamps/time zones.
- [ ] Normalize actor/source metadata.
- [ ] Normalize project references.
- [ ] Detect missing required metadata.
- [ ] Mark unconfirmed facts.
- [ ] Detect likely duplicate records.
- [ ] Preserve conflicting information.
- [ ] Build normalization tests.

## 5.2 — Daily and Project Summaries
- [ ] Define daily summary template.
- [ ] Include work completed.
- [ ] Include owner requirements/corrections.
- [ ] Include agent analysis/proposals.
- [ ] Include approved decisions.
- [ ] Include implemented changes.
- [ ] Include tests and actual results.
- [ ] Include blockers and pending questions.
- [ ] Include next steps.
- [ ] Generate summary from selected records.
- [ ] Link summary to source records.
- [ ] Allow owner edit/approval.
- [ ] Prevent summary from inventing missing details.

## 5.3 — Document Ingestion
- [ ] Define supported file types for MVP.
- [ ] Define file size limits.
- [ ] Define upload permission.
- [ ] Define storage path and isolation.
- [ ] Implement upload metadata.
- [ ] Implement file hash/checksum.
- [ ] Implement parser for approved file types.
- [ ] Extract text and page/section metadata.
- [ ] Preserve source file reference.
- [ ] Handle scanned/image-only files as unsupported or OCR-deferred unless approved.
- [ ] Handle malformed/encrypted files safely.
- [ ] Add parser failure/retry state.
- [ ] Test large/invalid/duplicate files.

## 5.4 — Documentation Draft Generator
- [ ] Define technical documentation templates.
- [ ] Define nontechnical user guide templates.
- [ ] Gather source records for selected project.
- [ ] Build source manifest.
- [ ] Generate architecture/process summary only when evidence exists.
- [ ] Generate API/data flow details only from verified sources.
- [ ] Flag missing information.
- [ ] Flag contradictory information.
- [ ] Keep draft status until owner review.
- [ ] Allow manual edit.
- [ ] Store document versions.
- [ ] Export Markdown.
- [ ] Test that unsupported facts are not fabricated.

## 5.5 — Source Integration and Knowledge QA
- [ ] Define optional Git/source integration scope.
- [ ] Define read-only access and allowlisted repositories.
- [ ] Define file path exclusions.
- [ ] Exclude secrets, build artifacts, dependencies, and private data.
- [ ] Define optional n8n workflow import scope.
- [ ] Define workflow credential redaction.
- [ ] Import only explicitly selected sources.
- [ ] Link source evidence to records.
- [ ] Add source freshness metadata.
- [ ] Evaluate summary accuracy with owner-reviewed examples.
- [ ] Update knowledge processing docs.
- [ ] Submit report and wait approval.

---

# 8. PHASE 6 — LINKEDIN CONTENT GENERATOR

**Tujuan:** membantu owner mendokumentasikan pekerjaan dan pembelajaran profesional tanpa mengarang atau membocorkan informasi internal.

## 6.1 — Content Eligibility and Source Selection
- [ ] Define public-safe content rules.
- [ ] Define internal/confidential exclusion rules.
- [ ] Allow owner to select project/activity sources.
- [ ] Show source records before generation.
- [ ] Identify claims without evidence.
- [ ] Flag company/customer/vendor/person identifiers.
- [ ] Require owner review for ambiguous content.
- [ ] Do not include credentials, financial data, customer data, or internal architecture details unless explicitly approved.

## 6.2 — Content Ideation
- [ ] Extract themes from approved work records.
- [ ] Generate candidate content ideas.
- [ ] Group by technical learning, problem-solving, automation, AI workflow, system design, and professional growth.
- [ ] Provide source references per idea.
- [ ] Avoid repetitive ideas.
- [ ] Allow owner to save/discard ideas.

## 6.3 — Draft Generation and Editing
- [ ] Generate outline.
- [ ] Generate draft post.
- [ ] Support configurable tone and length.
- [ ] Preserve factual accuracy.
- [ ] Separate personal reflection from factual claims.
- [ ] Include source references in internal draft metadata.
- [ ] Allow manual editing.
- [ ] Save draft versions.
- [ ] Track draft status: idea/draft/reviewed/approved/archived.

## 6.4 — Review and Safety Gate
- [ ] Implement confidentiality checklist.
- [ ] Implement source verification checklist.
- [ ] Warn on unsupported claims.
- [ ] Warn on sensitive identifiers.
- [ ] Require manual owner approval.
- [ ] Ensure no auto-publishing feature exists in approved scope.
- [ ] Test safe and unsafe sample content.
- [ ] Document review workflow.
- [ ] Submit report and wait approval.

---

# 9. PHASE 7 — RAG / SEMANTIC KNOWLEDGE ASSISTANT

**Tujuan:** menjawab pertanyaan lintas proyek berdasarkan sumber SIKI yang relevan dan diizinkan.

**Precondition:** knowledge schema, permissions, source references, and ingestion pipeline stable.

## 7.1 — Retrieval Architecture
- [ ] Evaluate PostgreSQL full-text search baseline.
- [ ] Evaluate vector storage options.
- [ ] Evaluate PostgreSQL vector extension vs separate service.
- [ ] Evaluate embedding model/provider.
- [ ] Evaluate local vs external embedding privacy/cost.
- [ ] Define chunking strategy.
- [ ] Define metadata filters.
- [ ] Define permission-aware retrieval.
- [ ] Define index versioning.
- [ ] Record ADR and owner approval.

## 7.2 — Chunking and Embedding Pipeline
- [ ] Define source eligibility.
- [ ] Chunk notes and documents.
- [ ] Preserve source IDs and offsets.
- [ ] Attach project/classification metadata.
- [ ] Generate embeddings using approved model.
- [ ] Store model/version metadata.
- [ ] Handle retry and failure.
- [ ] Handle re-indexing.
- [ ] Handle source update.
- [ ] Handle archive/delete lifecycle.
- [ ] Test chunk boundaries and metadata integrity.

## 7.3 — Hybrid Search and Ranking
- [ ] Implement keyword retrieval.
- [ ] Implement semantic retrieval.
- [ ] Combine retrieval results if justified.
- [ ] Implement filters by project/type/status/date/classification.
- [ ] Implement ranking and deduplication.
- [ ] Limit results by permission.
- [ ] Return evidence snippets.
- [ ] Test relevant and irrelevant queries.
- [ ] Benchmark search latency.

## 7.4 — Grounded Answer Generation
- [ ] Define answer prompt and grounding rules.
- [ ] Include citations/source references.
- [ ] Separate facts, inference, and recommendations.
- [ ] Detect insufficient evidence.
- [ ] Detect conflicting sources.
- [ ] Show source dates/status.
- [ ] Avoid unsupported claims.
- [ ] Preserve answer traceability.
- [ ] Test hallucination-sensitive scenarios.
- [ ] Test cross-project leakage.

## 7.5 — Evaluation and MCP Retrieval
- [ ] Create representative question set.
- [ ] Create expected source set.
- [ ] Evaluate retrieval precision/recall qualitatively or quantitatively.
- [ ] Evaluate answer faithfulness.
- [ ] Evaluate permission enforcement.
- [ ] Evaluate stale data behavior.
- [ ] Expose approved RAG query tool via MCP.
- [ ] Add latency/cost monitoring if applicable.
- [ ] Document model/index configuration.
- [ ] Submit report and wait approval.

---

# 10. PHASE 8 — TESTING, SECURITY & HARDENING

**Tujuan:** memastikan sistem layak digunakan sebelum deployment.

## 8.1 — Test Plan and Coverage
- [ ] Consolidate test strategy.
- [ ] Map requirements to test cases.
- [ ] Identify critical user journeys.
- [ ] Define test data strategy.
- [ ] Define regression suite.
- [ ] Define release-blocking defects.
- [ ] Define UAT checklist.

## 8.2 — Functional and End-to-End Testing
- [ ] Test authentication/login/logout.
- [ ] Test project CRUD/archive.
- [ ] Test manual note create/edit/autosave.
- [ ] Test activity capture via MCP.
- [ ] Test daily summary.
- [ ] Test decision proposal/approval/history.
- [ ] Test issue lifecycle.
- [ ] Test knowledge search/filter.
- [ ] Test document draft and export.
- [ ] Test LinkedIn draft review.
- [ ] Test RAG answer with citations.
- [ ] Test agent revoke.
- [ ] Test owner approval flows.
- [ ] Test responsive layout and theme.

## 8.3 — Security Testing
- [ ] Review authentication and session.
- [ ] Test authorization bypass.
- [ ] Test cross-project access.
- [ ] Test IDOR/resource enumeration.
- [ ] Test injection and unsafe query handling.
- [ ] Test XSS/HTML rendering in rich text/Markdown.
- [ ] Test CSRF where applicable.
- [ ] Test rate limiting.
- [ ] Test upload validation.
- [ ] Test secret exposure in logs/API/errors.
- [ ] Test MCP tool permission bypass.
- [ ] Test credential revoke and rotation.
- [ ] Review dependency vulnerabilities.
- [ ] Review Docker/network exposure.
- [ ] Document findings and remediation.

## 8.4 — Reliability, Performance, and Recovery
- [ ] Test database outage.
- [ ] Test API restart.
- [ ] Test worker failure/retry.
- [ ] Test MCP client disconnect/retry.
- [ ] Test duplicate write protection.
- [ ] Test concurrent note edits.
- [ ] Benchmark dashboard.
- [ ] Benchmark keyword search.
- [ ] Benchmark semantic search if implemented.
- [ ] Test backup.
- [ ] Test restore.
- [ ] Test migration rollback/recovery strategy.
- [ ] Verify logs/health checks.
- [ ] Verify resource consumption on target machine.

## 8.5 — UAT and Release Candidate
- [ ] Prepare owner UAT environment.
- [ ] Prepare sanitized test data.
- [ ] Execute owner workflows.
- [ ] Record issues and feedback.
- [ ] Fix release-blocking defects.
- [ ] Re-run regression suite.
- [ ] Prepare release notes.
- [ ] Prepare known limitations.
- [ ] Prepare security review summary.
- [ ] Prepare backup/restore evidence.
- [ ] Owner approves release candidate.

---

# 11. PHASE 9 — DEPLOYMENT & OPERATIONS

**Tujuan:** menjalankan SIKI pada environment target dengan security, backup, monitoring, dan recovery yang jelas.

## 9.1 — Deployment Strategy
- [ ] Confirm deployment target.
- [ ] Confirm local-only vs remote/domain exposure.
- [ ] Confirm VPS/provider if remote deployment is selected.
- [ ] Confirm domain and DNS ownership.
- [ ] Design production network.
- [ ] Design reverse proxy/HTTPS.
- [ ] Design service topology.
- [ ] Design persistent volumes.
- [ ] Design production resource limits.
- [ ] Design environment separation.
- [ ] Obtain owner approval before provisioning.

## 9.2 — Production Configuration
- [ ] Create production environment template.
- [ ] Provision secrets securely.
- [ ] Configure database credentials.
- [ ] Configure application settings.
- [ ] Configure MCP endpoint/auth.
- [ ] Configure CORS/host restrictions.
- [ ] Configure HTTPS.
- [ ] Configure session security.
- [ ] Configure logging/monitoring.
- [ ] Configure health checks.
- [ ] Verify no secret in Git or image layers.

## 9.3 — Database and Data Migration
- [ ] Provision dedicated production PostgreSQL.
- [ ] Provision dedicated persistent volume.
- [ ] Apply approved migrations.
- [ ] Create least-privilege roles.
- [ ] Configure backup destination.
- [ ] Configure backup encryption.
- [ ] Run initial backup.
- [ ] Restore test in isolated environment.
- [ ] Define migration/rollback procedure.
- [ ] Do not import unapproved company/personal data.

## 9.4 — Application Deployment and Verification
- [ ] Build release artifact/container images.
- [ ] Scan dependencies/images where supported.
- [ ] Deploy backend.
- [ ] Deploy frontend.
- [ ] Deploy MCP service.
- [ ] Deploy worker if included.
- [ ] Configure network routes.
- [ ] Verify health endpoints.
- [ ] Verify login.
- [ ] Verify note create/read.
- [ ] Verify MCP read/write.
- [ ] Verify search.
- [ ] Verify backup job.
- [ ] Verify HTTPS and access boundaries.
- [ ] Run smoke tests.
- [ ] Confirm rollback path.

## 9.5 — Operations, Monitoring, and Handover
- [ ] Write operations runbook.
- [ ] Write backup/restore runbook.
- [ ] Write credential rotation guide.
- [ ] Write MCP client onboarding guide.
- [ ] Write incident response guide.
- [ ] Configure monitoring/alerts.
- [ ] Configure log retention.
- [ ] Configure backup retention.
- [ ] Schedule restore drills.
- [ ] Define upgrade cadence.
- [ ] Define patch/dependency maintenance.
- [ ] Define data export process.
- [ ] Define owner support workflow.
- [ ] Complete production handover.
- [ ] Owner signs production acceptance.

---

# 12. Cross-Phase Quality Checklist

Gunakan checklist ini pada setiap phase/subphase yang relevan.

## 12.1 Data integrity
- [ ] Validation dilakukan di backend.
- [ ] Constraint database sesuai.
- [ ] Transaction boundary jelas.
- [ ] Retry/idempotency dipertimbangkan.
- [ ] Histori tidak tertimpa.
- [ ] Backup/restore impact dipertimbangkan.

## 12.2 Security and privacy
- [ ] Authentication dan authorization sesuai.
- [ ] Project scope tidak bocor.
- [ ] Secret tidak masuk repository/log/output.
- [ ] Sensitive action memerlukan approval.
- [ ] Data classification dihormati.
- [ ] Integrasi eksternal mendapat izin.

## 12.3 Engineering quality
- [ ] Code modular dan readable.
- [ ] Error handling konsisten.
- [ ] Tests ditambahkan.
- [ ] Lint/type checks dijalankan bila tersedia.
- [ ] No unrelated changes.
- [ ] Dependency baru punya alasan.

## 12.4 Documentation and handover
- [ ] README/setup diperbarui.
- [ ] Architecture/API/schema docs diperbarui.
- [ ] Changelog diperbarui.
- [ ] Project status diperbarui.
- [ ] Known limitations dicatat.
- [ ] Execution report lengkap.
- [ ] Owner review selesai.

---

# 13. Dependency Map

```text
PHASE 0 — DISCOVERY & APPROVAL
   |
   v
PHASE 1 — DATABASE
   |
   v
PHASE 2 — BACKEND
   |
   +----------------------+
   |                      |
   v                      v
PHASE 3 — CORE UI       PHASE 4 — MCP
   |                      |
   +----------+-----------+
              |
              v
PHASE 5 — KNOWLEDGE PROCESSING
   |
   +----------------------+
   |                      |
   v                      v
PHASE 6 — LINKEDIN       PHASE 7 — RAG
   |                      |
   +-----------+----------+
               |
               v
PHASE 8 — TESTING & HARDENING
               |
               v
PHASE 9 — DEPLOYMENT & OPERATIONS
```

Catatan:
- Phase 3 dan Phase 4 dapat berjalan berurutan sesuai roadmap yang disetujui; diagram menunjukkan dependency konseptual, bukan izin paralel.
- Phase 6 LinkedIn dan Phase 7 RAG sama-sama membutuhkan knowledge yang cukup stabil.
- Phase 8 harus menguji seluruh modul yang benar-benar masuk release scope.
- Phase 9 hanya setelah release candidate approved.

---

# 14. Global Definition of Done

Sebuah phase/subphase baru dapat direkomendasikan selesai bila:

1. Scope yang disetujui selesai.
2. Semua acceptance criteria pada scope tersebut terpenuhi.
3. Tidak ada perubahan di luar scope.
4. Test/validation dijalankan dan hasil aktual disertakan.
5. Tidak ada failing test yang disembunyikan.
6. Security dan data-integrity impact diperiksa.
7. Dokumentasi dan changelog diperbarui.
8. File yang berubah dicantumkan.
9. Risiko, keterbatasan, dan pending items dinyatakan.
10. Tidak ada secret dalam source/report.
11. Tidak ada perubahan destructive tanpa approval.
12. Owner memberi status Approve.

---

# 15. Current Project Status Snapshot

Snapshot ini berdasarkan informasi proyek yang tersedia pada 2026-12-17; sinkronkan dengan file status lokal sebelum mengubah status.

| Item | Status | Catatan |
|---|---|---|
| Workspace SIKI | Exists | `C:\Fakhirah\SIKI-Personalized-Secretary` |
| Private GitHub repository | Exists | Local `.git`/remote perlu diverifikasi; jangan diasumsikan sudah tersambung |
| Phase 0.1 | APPROVED | Bootstrap/governance selesai |
| Phase 0.2 initial audit | Reported complete | Targeted verification/final approval masih perlu ditinjau |
| DEC-003 | APPROVED — principle | Dedicated isolated PostgreSQL SIKI |
| SIKI DB/container/volume | NOT CREATED | Tidak ada izin implementasi dari DEC-003 saja |
| PRD | Draft created in this package | Menunggu owner review |
| Master task list | Draft created in this package | Menunggu owner review |
| Phase 0.3 | Not started / proposed | Requirements finalization |
| Phase 0.4 | Not started | Architecture and technology decisions |
| Phase 0.5 | Not started | Detailed database design |
| Phase 0.6 | Not started | Phase 0 approval gate |
| Phase 1–9 | Not started | Product implementation |

---

# 16. Suggested Next Execution Order

Jangan kirim seluruh task list ini sebagai satu prompt implementasi. Gunakan sebagai master backlog.

Urutan tindakan terdekat:
1. Owner review `SIKI_PRD.md` dan `SIKI_TASK_LIST.md`.
2. Finalize Phase 0.2 targeted verification.
3. Approve/Revise PRD scope dan requirements.
4. Jalankan Phase 0.3 dalam subphase kecil.
5. Lanjut Phase 0.4 architecture decisions.
6. Lanjut Phase 0.5 database design.
7. Jalankan Phase 0.6 final readiness gate.
8. Baru mulai Phase 1 setelah approval eksplisit.

**STOP RULE:** Jika ada ketidakjelasan requirement, risiko data, konflik keputusan, atau tindakan yang mengubah environment di luar scope, agent harus berhenti dan meminta owner clarification/approval.

---

# 17. Owner Review Log

| Version | Date | Reviewer | Decision | Notes |
|---|---|---|---|---|
| 0.1.0 | 2026-12-17 | Pending | DRAFT | Initial comprehensive PRD and task backlog |
