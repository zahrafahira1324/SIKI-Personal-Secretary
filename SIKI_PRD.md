# SIKI — Product Requirements Document (PRD)

> **Dokumen:** `SIKI_PRD.md`  
> **Nama produk:** SIKI — Personalized Secretary  
> **Jenis:** Product Requirements Document + baseline product specification  
> **Status:** Draft komprehensif untuk review dan owner approval  
> **Pemilik produk:** Owner SIKI  
> **Workspace lokal:** `C:\Fakhirah\SIKI-Personalized-Secretary`  
> **Repository:** GitHub private repository (sudah dibuat; status local Git/remote perlu diverifikasi)  
> **Bahasa dokumen:** Indonesia  
> **Versi:** 0.1.0  
> **Terakhir diperbarui:** 2026-12-17

---

## 0. Cara Membaca dan Status Keputusan

Dokumen ini menggabungkan kebutuhan produk, batasan operasional, rancangan perilaku sistem, dan acceptance criteria. Dokumen ini **bukan izin otomatis untuk mengimplementasikan semua fitur**. Setiap phase dan subphase tetap memerlukan scope prompt, execution report, review, dan approval owner.

### 0.1 Label status

| Label | Arti |
|---|---|
| **APPROVED** | Sudah dinyatakan/disetujui owner secara eksplisit. |
| **AGREED — PRINCIPLE** | Prinsip produk/arsitektur sudah disetujui, tetapi rincian implementasinya belum. |
| **PROPOSED** | Rancangan kerja yang disusun untuk melengkapi PRD; perlu review owner sebelum dianggap final. |
| **TBD** | Belum diputuskan; jangan mengarang nilai atau mengunci implementasi. |
| **DEFERRED** | Sengaja ditunda ke fase berikutnya. |
| **OUT OF SCOPE** | Tidak termasuk target versi awal kecuali owner menyetujui change request. |

### 0.2 Keputusan yang sudah diketahui

| ID | Keputusan | Status | Catatan |
|---|---|---|---|
| DEC-001 | Aktivitas dikumpulkan dengan pendekatan hybrid: MCP menangkap aktivitas penting dan daily summary; input manual tetap tersedia. | APPROVED / sesuai keputusan proyek | Detail schema dan trigger masih perlu dirancang. |
| DEC-002 | MCP write permission bersifat trusted untuk operasi create terstruktur rutin; perubahan sensitif dan penghapusan memerlukan persetujuan eksplisit. | APPROVED / sesuai keputusan proyek | Definisi operasi sensitif, autentikasi, dan audit trail harus dirinci. |
| DEC-003 | SIKI memiliki PostgreSQL Docker instance/container khusus, terisolasi dari database proyek lain, dengan database, persistent volume, credential, konfigurasi, serta strategi backup/recovery sendiri. | APPROVED — Owner, Phase 0.2 | Persetujuan prinsip saja. Belum menyetujui versi/config final, port, resource limit, pembuatan container/database/volume, atau credential. |
| DEC-004 | LinkedIn generator menghasilkan ide/draft untuk review manual; tidak melakukan publikasi otomatis. | APPROVED / sesuai keputusan proyek | Konten harus bersumber dari pekerjaan yang aman dibagikan. |
| DEC-005 | Pengembangan dilakukan bertahap dengan prompt per subphase, execution report, dan approval owner sebelum lanjut. | APPROVED | Status review: Approve / Revise / Block. |
| DEC-006 | Urutan pengembangan produk: Database → Backend → Core UI → MCP → Knowledge Processing → LinkedIn → RAG → Testing → Deployment. | APPROVED | Phase 0 adalah persiapan/discovery dan terpisah dari urutan produk. |
| DEC-007 | Identitas UI: rose-pink elegan; hybrid workspace; rich-text + Markdown; light/dark theme; autosave debounce + saved-state; collapsible sidebar; responsive desktop/tablet/mobile. | APPROVED sebagai arah desain | Detail design system dan komponen masih perlu dibuat. |

### 0.3 Hal yang belum boleh diasumsikan

- Framework frontend/backend, ORM, migration tool, authentication provider, editor library, vector database, embedding model, local LLM, hosting provider, domain, dan strategi object storage belum final.
- Tidak boleh menganggap semua riwayat chat, seluruh filesystem, semua repository, atau semua aplikasi dapat dibaca otomatis.
- Tidak boleh menganggap integrasi otomatis dengan platform AI tersedia tanpa connector/API/MCP dan izin yang benar.
- Tidak boleh mengirim data perusahaan, kredensial, token, dokumen internal, atau informasi sensitif ke layanan eksternal tanpa izin.
- Tidak boleh melakukan perubahan sistem, penghapusan data, atau publikasi konten secara otonom.
- Tidak boleh mengubah atau memakai database/container/volume milik Allure atau proyek lain untuk SIKI.

---

# 1. Ringkasan Produk

## 1.1 Visi

SIKI adalah **personal, local-first project memory and work secretary** berbasis web yang membantu owner menyimpan, mengorganisasi, menelusuri, dan menggunakan kembali konteks pekerjaan serta proyek yang tersebar di percakapan AI, catatan manual, dokumen, keputusan, perubahan teknis, dan hasil pengujian.

SIKI menjadi context store jangka panjang yang dapat diakses oleh owner dan AI agents/LLM yang diizinkan melalui MCP. Tujuannya bukan menyimpan semua percakapan mentah, melainkan menjaga pengetahuan kerja yang bernilai agar tidak hilang, tertimbun, atau terputus antar-sesi dan antar-agent.

## 1.2 Pernyataan nilai

> Owner bekerja bersama AI/agent → poin penting dipilih dan dikirim melalui MCP atau input manual → SIKI menyimpan sebagai catatan terstruktur dengan sumber dan status → owner/agent mencari kembali konteks → pengetahuan tersebut membantu melanjutkan proyek, investigasi, dokumentasi, dan penyusunan konten profesional.

## 1.3 Masalah yang ingin diselesaikan

1. Konteks proyek tersebar di banyak chat, file, tools, dan sesi AI.
2. Keputusan, usulan AI, kebutuhan owner, dan implementasi nyata sering tercampur.
3. Detail pekerjaan dan hasil troubleshooting mudah terlupakan.
4. AI agent yang berbeda tidak otomatis mengetahui riwayat keputusan dan konteks sebelumnya.
5. Dokumentasi teknis dan user guide tertinggal dari perubahan implementasi.
6. Ketika muncul issue, owner perlu menelusuri requirement, keputusan, perubahan, dan hasil tes secara manual.
7. Pekerjaan dan solusi yang sudah dilakukan sulit diubah menjadi portofolio atau konten LinkedIn yang akurat.

## 1.4 Tujuan produk

- Memiliki satu tempat terstruktur untuk memori proyek dan aktivitas kerja.
- Mengurangi pengulangan penjelasan konteks ke AI agents.
- Memastikan sumber, waktu, proyek, status, dan jenis informasi dapat ditelusuri.
- Menjaga histori keputusan dan perubahan tanpa menimpa catatan lama.
- Membantu menghasilkan dokumentasi dari sumber yang tersedia.
- Membantu investigasi issue dengan memisahkan fakta, dugaan, dan rekomendasi.
- Menghasilkan ide/draft LinkedIn dari pekerjaan yang sudah dilakukan dan aman dibagikan.
- Menyediakan akses melalui web UI dan MCP.
- Menjaga kontrol data di tangan owner.

## 1.5 Non-goals

Versi awal SIKI **bukan**:
- Sistem project management penuh pengganti Jira/Linear/Trello.
- Pengganti Git, source control, ticketing, atau dokumentasi resmi organisasi.
- Chatbot yang menjamin semua jawaban benar tanpa sumber.
- Sistem yang otomatis membaca semua chat atau semua file di komputer.
- Agent yang boleh mengubah repository, database, server, atau workflow tanpa approval.
- Platform publik multi-tenant/SaaS.
- Auto-publisher LinkedIn.
- Sistem untuk menyimpan password, API key, token, atau secret dalam bentuk plaintext.
- Sistem untuk mengumpulkan data perusahaan tanpa otorisasi.

---

# 2. Pengguna, Persona, dan Hak Akses

## 2.1 Persona utama

### P-01 — Owner / Personal Secretary Owner
- Pemilik data dan pengambil keputusan akhir.
- Membuat proyek, melihat catatan, mengoreksi informasi, mengelola keputusan, menyetujui tindakan sensitif, dan mengatur integrasi.
- Dapat mengakses seluruh data yang memang menjadi bagian dari workspace SIKI.
- Menentukan data mana yang boleh digunakan untuk dokumentasi atau konten publik.

### P-02 — Trusted AI Agent
Contoh: Anti-Gravity, GPT, Gemini, Claude, atau agent lain yang dihubungkan secara eksplisit.
- Membuat catatan terstruktur melalui MCP sesuai scope permission.
- Mencari dan membaca konteks yang diizinkan.
- Mengirim daily summary dan execution report.
- Tidak otomatis berhak menghapus data atau mengubah keputusan final.
- Tidak boleh mengklaim tindakan berhasil jika tool belum mengonfirmasi keberhasilan.

### P-03 — Future Read-only Collaborator (opsional)
- Bukan target wajib MVP.
- Dapat dipertimbangkan bila owner membutuhkan pembaca tertentu.
- Harus memiliki batas akses per proyek dan tidak boleh melihat data personal/proyek lain tanpa izin.

## 2.2 Prinsip akses

1. Least privilege: setiap agent hanya memperoleh akses yang diperlukan.
2. Owner remains in control: owner tetap pemegang keputusan.
3. Read dan write permission dipisahkan.
4. Create terstruktur rutin dapat dilakukan trusted agent dalam scope yang disetujui.
5. Update sensitif, perubahan status keputusan final, bulk update, dan delete memerlukan approval.
6. Semua operasi penting dicatat di audit log.
7. Credential tidak pernah dikembalikan sebagai bagian dari hasil pencarian atau ringkasan.
8. Akses dapat dicabut oleh owner.

## 2.3 Matriks permission awal (PROPOSED)

| Aksi | Owner | Trusted Agent | Read-only Collaborator |
|---|---:|---:|---:|
| Search/read catatan yang diizinkan | Ya | Ya, sesuai scope | Sesuai grant |
| Create activity/note terstruktur | Ya | Ya, sesuai scope | Tidak |
| Create daily summary | Ya | Ya, sesuai scope | Tidak |
| Create issue/decision proposal | Ya | Ya sebagai proposal | Tidak |
| Mengubah keputusan menjadi Approved | Ya | Tidak secara mandiri | Tidak |
| Update catatan non-sensitif | Ya | Terbatas, sesuai policy | Tidak |
| Menghapus catatan | Approval/konfirmasi | Meminta approval | Tidak |
| Mengubah permission/credential | Ya | Tidak | Tidak |
| Export data | Ya | Tidak kecuali diberi izin khusus | Tidak |
| Mengubah atau menjalankan sistem eksternal | Approval eksplisit | Tidak pada MVP | Tidak |

---

# 3. Product Scope dan Release Strategy

## 3.1 MVP

MVP harus menghasilkan sistem yang dapat digunakan secara nyata untuk:
- membuat dan mengelola proyek;
- menyimpan catatan/aktivitas secara manual dan melalui MCP;
- mengelompokkan informasi berdasarkan proyek, jenis, status, sumber, dan waktu;
- menyimpan keputusan dengan histori;
- membuat daily summary;
- mencari dan membuka catatan;
- mengelola isu dan pekerjaan tertunda secara dasar;
- mengakses data melalui web UI dan MCP;
- melakukan backup dan restore yang teruji;
- melindungi data dengan autentikasi, authorization, audit, dan secret handling.

## 3.2 Setelah MVP

- Parsing dan pemrosesan dokumen lebih luas.
- Draft dokumentasi teknis/user guide berbasis sumber.
- Integrasi source code/Git/workflow dengan izin dan connector yang sesuai.
- Investigation assistant.
- LinkedIn idea/draft generator.
- Semantic search/RAG.
- Ringkasan lintas proyek dan insight.
- Knowledge graph/relasi lanjutan bila terbukti dibutuhkan.

## 3.3 Prioritas

| Prioritas | Makna |
|---|---|
| P0 — Critical | Tanpa ini sistem tidak aman atau fungsi inti tidak dapat dipakai. |
| P1 — High | Sangat penting untuk pengalaman inti dan nilai produk. |
| P2 — Medium | Meningkatkan produktivitas; dapat menyusul MVP. |
| P3 — Future | Eksperimen atau peningkatan lanjutan. |

---

# 4. Prinsip Produk dan Data Governance

## 4.1 Kebenaran dan provenance

Setiap informasi harus memiliki klasifikasi yang cukup agar SIKI tidak mencampur:
- kebutuhan/arahan owner;
- koreksi owner;
- analisis AI;
- usulan/rekomendasi;
- keputusan;
- implementasi;
- hasil pengujian;
- issue/risiko;
- pertanyaan/pending item;
- ringkasan.

Catatan penting sebaiknya memiliki source reference ke percakapan, file, commit, issue, execution report, atau sumber lain jika tersedia.

## 4.2 Status informasi

Status yang disarankan:
- `draft`
- `proposed`
- `pending_confirmation`
- `approved`
- `implemented`
- `verified`
- `blocked`
- `superseded`
- `archived`

Status harus dipakai secara konsisten. Contoh: usulan agent tidak boleh otomatis diberi status `approved`.

## 4.3 Prinsip histori

- Perubahan keputusan dibuat sebagai versi/record baru atau event histori.
- Keputusan sebelumnya tidak dihapus diam-diam.
- Catatan yang digantikan diberi relasi `superseded_by`.
- Audit log menyimpan actor, waktu, operasi, objek, dan ringkasan perubahan yang aman.
- Penghapusan harus melalui approval dan mempertimbangkan retention/backup.

## 4.4 Anti-hallucination

- Jika sumber tidak menjelaskan fakta, tandai `unknown` atau `needs_confirmation`.
- Bedakan fakta eksplisit, inferensi, dan rekomendasi.
- Jawaban knowledge assistant harus menyertakan sumber yang mendukung.
- Jika sumber bertentangan, tampilkan konflik; jangan memilih secara diam-diam.
- Jika tidak ada sumber relevan, katakan bahwa informasi belum ditemukan.

## 4.5 Data classification (PROPOSED)

| Kategori | Contoh | Perlakuan |
|---|---|---|
| Public | Konten yang sudah dipublikasikan | Boleh digunakan sesuai konteks |
| Internal | Catatan proses non-rahasia | Akses terbatas; jangan otomatis dipublikasikan |
| Confidential | Informasi internal bisnis, customer, transaksi | Default tidak boleh digunakan untuk AI eksternal atau konten publik |
| Secret | Password, token, private key | Jangan simpan di knowledge store; gunakan secret manager/env |
| Personal | Catatan pribadi owner | Isolasi dari proyek perusahaan dan kontrol akses ketat |

---

# 5. User Journey Utama

## 5.1 Journey A — Mencatat aktivitas dari AI agent

1. Owner dan agent bekerja dalam suatu proyek.
2. Owner meminta agent merangkum aktivitas atau agent menjalankan daily summary sesuai instruksi.
3. Agent memisahkan kebutuhan owner, analisis/usulan, keputusan, perubahan yang dilakukan, hasil tes, dan hal pending.
4. Agent memanggil MCP tool untuk membuat catatan.
5. SIKI memvalidasi schema, permission, project scope, idempotency, dan field wajib.
6. SIKI menyimpan catatan dan source metadata.
7. SIKI mengembalikan hasil create beserta ID dan status.
8. Owner dapat membuka catatan melalui UI.
9. Bila ada data ambigu, catatan diberi label pending/needs confirmation, bukan dianggap final.

## 5.2 Journey B — Mencatat manual

1. Owner membuka workspace atau halaman proyek.
2. Owner membuat note/activity.
3. Owner memilih proyek, kategori, status, tanggal, dan tags.
4. Owner menulis konten dengan rich text atau Markdown.
5. Autosave menyimpan perubahan setelah debounce.
6. UI menunjukkan `Saving`, `Saved`, atau `Error`.
7. Catatan dapat dicari dan dihubungkan dengan keputusan/issue/dokumen.

## 5.3 Journey C — Melanjutkan proyek

1. Owner/agent mencari proyek atau topik.
2. SIKI menampilkan ringkasan konteks dan catatan terkait.
3. Agent meminta konteks yang relevan melalui MCP.
4. SIKI mengembalikan sumber, status, keputusan terakhir, pending items, dan batasan.
5. Agent melanjutkan pekerjaan tanpa menganggap informasi yang belum dikonfirmasi sebagai fakta.

## 5.4 Journey D — Mengelola keputusan

1. Keputusan dibuat sebagai proposal atau draft.
2. Owner meninjau konteks, alternatif, alasan, risiko, dan dampak.
3. Owner memilih Approve, Revise, atau Reject/Block.
4. SIKI menyimpan keputusan dan identitas approver/waktu.
5. Perubahan keputusan di masa depan membuat histori baru.

## 5.5 Journey E — Investigasi issue

1. Issue dicatat dengan gejala, dampak, waktu, dan sistem terkait.
2. SIKI mencari requirement, keputusan, aktivitas, perubahan, dokumen, dan hasil tes relevan.
3. Assistant menyusun fakta, hipotesis, bukti, hal yang belum diketahui, dan langkah investigasi.
4. Owner memvalidasi analisis.
5. Hasil investigasi dan solusi dicatat kembali ke SIKI.

## 5.6 Journey F — Membuat dokumentasi

1. Owner memilih proyek dan jenis dokumentasi.
2. SIKI mengambil sumber yang tersedia dan diizinkan.
3. Sistem membuat draft dengan referensi sumber dan bagian yang belum diketahui.
4. Owner meninjau dan mengoreksi.
5. Dokumen hanya dianggap final setelah approval owner.
6. Tidak boleh mengarang konfigurasi, field, endpoint, atau alur yang tidak ada sumbernya.

## 5.7 Journey G — Membuat konten LinkedIn

1. Owner memilih proyek/aktivitas yang aman dibagikan.
2. SIKI mengumpulkan hasil kerja, tantangan, solusi, dan pembelajaran.
3. Generator mengusulkan angle, outline, atau draft.
4. Sistem memeriksa data sensitif dan sumber.
5. Owner mengedit dan menyetujui secara manual.
6. Tidak ada publikasi otomatis pada scope yang disepakati.

---

# 6. Functional Requirements

Format ID: `FR-[MODULE]-NNN`.

## 6.1 Workspace, Dashboard, dan Navigation

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-WS-001 | Menyediakan dashboard ringkasan aktivitas dan proyek. | P1 | Menampilkan data aktual dari SIKI, bukan angka hardcoded. |
| FR-WS-002 | Menyediakan navigasi ke Dashboard, Projects, Knowledge, Issues, Documentation, LinkedIn, dan Settings. | P1 | Semua menu membuka halaman yang benar dan mengikuti permission. |
| FR-WS-003 | Menyediakan sidebar yang dapat collapse/expand. | P2 | Status layout nyaman digunakan di desktop/tablet/mobile. |
| FR-WS-004 | Menampilkan aktivitas terbaru. | P1 | Urutan dan timestamp benar; item dapat dibuka. |
| FR-WS-005 | Menampilkan pending items dan keputusan yang menunggu owner. | P1 | Hanya item status pending yang ditampilkan. |
| FR-WS-006 | Menyediakan filter rentang waktu/proyek/status. | P2 | Filter memengaruhi hasil dan dapat di-reset. |
| FR-WS-007 | Menyediakan empty/loading/error states. | P1 | Pengguna memahami keadaan data dan cara pulih. |

## 6.2 Project Management

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-PROJ-001 | Membuat proyek. | P0 | Nama dan identifier valid; project tersimpan. |
| FR-PROJ-002 | Mengubah metadata proyek. | P1 | Perubahan tercatat dan tidak merusak relasi. |
| FR-PROJ-003 | Mengarsipkan proyek. | P1 | Proyek tidak hilang; masih dapat ditelusuri sesuai permission. |
| FR-PROJ-004 | Menampilkan overview proyek. | P1 | Menampilkan deskripsi, status, aktivitas, keputusan, issues, dan dokumen terkait. |
| FR-PROJ-005 | Mengelola tags/kategori proyek. | P2 | Tidak ada duplikasi yang tidak disengaja. |
| FR-PROJ-006 | Memisahkan data personal dan data proyek organisasi. | P0 | Query dan permission tidak mencampur data tanpa izin. |
| FR-PROJ-007 | Menghubungkan satu catatan dengan proyek yang relevan. | P0 | Relasi valid dan dapat ditelusuri. |

## 6.3 Notes dan Activity Capture

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-NOTE-001 | Membuat catatan manual. | P0 | Catatan tersimpan dengan metadata minimum. |
| FR-NOTE-002 | Mengedit catatan. | P0 | Perubahan tersimpan dan status UI akurat. |
| FR-NOTE-003 | Autosave dengan debounce. | P1 | Tidak mengirim request pada setiap keystroke; status saving/saved/error jelas. |
| FR-NOTE-004 | Rich-text dan Markdown support. | P1 | Konten dapat ditulis, disimpan, dan dirender konsisten. |
| FR-NOTE-005 | Menyimpan activity dari MCP. | P0 | Tool create menerima schema valid dan mengembalikan record ID. |
| FR-NOTE-006 | Mendukung daily summary. | P1 | Summary dapat dibuat manual atau via trusted agent. |
| FR-NOTE-007 | Mencatat actor/source. | P0 | Setiap record dapat mengidentifikasi owner/agent/manual/MCP. |
| FR-NOTE-008 | Mencatat waktu kejadian dan waktu pencatatan secara terpisah. | P1 | Timestamp tidak rancu. |
| FR-NOTE-009 | Mendukung kategori informasi. | P0 | Kebutuhan, usulan, keputusan, implementasi, tes, issue, pending, dan ringkasan dapat dibedakan. |
| FR-NOTE-010 | Mendukung tags. | P2 | Tags dapat dicari dan difilter. |
| FR-NOTE-011 | Mencegah duplikasi akibat retry MCP. | P0 | Idempotency key atau mekanisme setara mencegah duplicate create. |
| FR-NOTE-012 | Mendukung source references. | P1 | URL/ID/path/commit reference disimpan sebagai metadata aman. |
| FR-NOTE-013 | Menandai informasi belum terkonfirmasi. | P0 | Unconfirmed data tidak muncul sebagai keputusan final. |
| FR-NOTE-014 | Menyimpan histori update. | P1 | Perubahan penting dapat ditelusuri. |
| FR-NOTE-015 | Mendukung archive. | P2 | Archive berbeda dari delete. |

## 6.4 Decisions

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-DEC-001 | Membuat decision record. | P0 | Memiliki title, context, options, decision, rationale, owner, status, date. |
| FR-DEC-002 | Mendukung status Proposed/Pending/Approved/Rejected/Superseded. | P0 | Status transition tervalidasi. |
| FR-DEC-003 | Hanya owner dapat menetapkan Approved final. | P0 | Agent tidak dapat mengubah proposal menjadi approval tanpa izin eksplisit. |
| FR-DEC-004 | Menyimpan histori keputusan. | P0 | Keputusan lama tidak tertimpa diam-diam. |
| FR-DEC-005 | Menghubungkan keputusan dengan proyek, issue, dan catatan. | P1 | Relasi dapat ditelusuri dua arah. |
| FR-DEC-006 | Menampilkan keputusan yang perlu review. | P1 | Pending decision mudah ditemukan. |

## 6.5 Issues dan Investigation

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-ISS-001 | Membuat issue. | P1 | Memiliki title, description, severity/priority, status, project, source. |
| FR-ISS-002 | Mencatat gejala, dampak, environment, waktu, dan langkah reproduksi. | P1 | Field dapat dilihat dan diedit. |
| FR-ISS-003 | Menghubungkan issue dengan keputusan, aktivitas, dokumen, dan tes. | P1 | Related records tampil. |
| FR-ISS-004 | Mendukung status Open/In Progress/Blocked/Resolved/Closed. | P1 | Transisi status tercatat. |
| FR-ISS-005 | Menyimpan fakta, hipotesis, bukti, dan rekomendasi secara terpisah. | P1 | UI tidak mencampur dugaan dan fakta. |
| FR-ISS-006 | Menyimpan resolution dan verification evidence. | P1 | Issue tidak dianggap verified tanpa bukti/konfirmasi. |
| FR-ISS-007 | Menyediakan timeline issue. | P2 | Riwayat tindakan dapat ditelusuri. |

## 6.6 Knowledge Library

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-KNOW-001 | Menampilkan knowledge items lintas proyek sesuai permission. | P1 | Data terfilter sesuai akses. |
| FR-KNOW-002 | Mendukung kategori dan tags. | P1 | Filter berfungsi. |
| FR-KNOW-003 | Menampilkan source dan provenance. | P0 | Pengguna dapat membuka sumber yang tersedia. |
| FR-KNOW-004 | Menghubungkan knowledge dengan proyek/decision/issue/document. | P1 | Relasi dapat ditelusuri. |
| FR-KNOW-005 | Menandai informasi stale/berpotensi usang. | P2 | Tanggal dan status review terlihat. |
| FR-KNOW-006 | Menangani konflik sumber. | P1 | Konflik ditampilkan sebagai unresolved conflict, bukan disembunyikan. |

## 6.7 Documentation Generator

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-DOC-001 | Membuat draft dokumentasi dari catatan dan sumber yang tersedia. | P2 | Draft menyertakan referensi sumber. |
| FR-DOC-002 | Mendukung technical documentation. | P2 | Struktur mencakup arsitektur, komponen, data flow, API, konfigurasi non-secret, dan testing jika sumber tersedia. |
| FR-DOC-003 | Mendukung user guide sederhana. | P2 | Bahasa sesuai target pembaca dan hanya menjelaskan fitur terverifikasi. |
| FR-DOC-004 | Menandai bagian yang belum diketahui. | P0 | Tidak mengarang informasi yang tidak tersedia. |
| FR-DOC-005 | Memerlukan owner review sebelum draft menjadi final. | P0 | Status draft/final jelas. |
| FR-DOC-006 | Menyimpan versi dokumen dan sumber. | P2 | Perubahan dapat dibandingkan. |
| FR-DOC-007 | Export Markdown. | P1 | File Markdown valid dan dapat dibuka. |
| FR-DOC-008 | Memungkinkan manual edit. | P1 | Perubahan owner tersimpan. |

## 6.8 LinkedIn Content Generator

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-LI-001 | Menghasilkan ide konten dari aktivitas/proyek terpilih. | P2 | Ide punya sumber aktivitas. |
| FR-LI-002 | Menghasilkan outline dan draft. | P2 | Draft dapat diedit manual. |
| FR-LI-003 | Menyediakan beberapa angle konten. | P3 | Angle tetap berlandaskan sumber. |
| FR-LI-004 | Memeriksa data sensitif/internal sebelum digunakan. | P0 | Konten berisiko diberi warning/block. |
| FR-LI-005 | Menyertakan daftar sumber yang digunakan. | P1 | Owner dapat memeriksa klaim. |
| FR-LI-006 | Tidak mempublikasikan otomatis. | P0 | Tidak ada auto-publish workflow dalam scope yang disetujui. |
| FR-LI-007 | Menyimpan draft dan status review. | P2 | Draft dapat dilanjutkan nanti. |
| FR-LI-008 | Mendukung tone/format yang dapat dikonfigurasi. | P3 | Draft tetap dapat diedit. |

## 6.9 Search and RAG

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-SEARCH-001 | Keyword search untuk catatan, proyek, keputusan, issue, dan dokumen. | P0 | Hasil relevan dan permission-aware. |
| FR-SEARCH-002 | Filter berdasarkan project/type/status/date/source/tags. | P1 | Filter bekerja bersama. |
| FR-SEARCH-003 | Semantic search. | P2 | Mengembalikan hasil relevan dan sumber. |
| FR-RAG-001 | Menjawab pertanyaan berdasarkan knowledge yang diizinkan. | P2 | Jawaban menyertakan citations/references. |
| FR-RAG-002 | Mengembalikan evidence snippets. | P2 | Pengguna dapat menilai relevansi sumber. |
| FR-RAG-003 | Menyatakan insufficient evidence. | P0 | Tidak membuat jawaban pasti ketika bukti kurang. |
| FR-RAG-004 | Memfilter retrieval berdasarkan permission dan project scope. | P0 | Tidak ada cross-project data leakage. |
| FR-RAG-005 | Memperbarui index saat sumber berubah. | P2 | Perubahan tidak meninggalkan hasil stale tanpa penanda. |
| FR-RAG-006 | Menghapus/menonaktifkan chunk dari index sesuai lifecycle sumber. | P1 | Data yang dihapus/diarsipkan tidak terus muncul tanpa kontrol. |
| FR-RAG-007 | Mencatat model/index version. | P2 | Hasil retrieval dapat diaudit. |

## 6.10 MCP Integration

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-MCP-001 | Menyediakan MCP server untuk SIKI. | P0 | MCP client dapat initialize dan discover tools. |
| FR-MCP-002 | Menyediakan tool search context. | P0 | Hasil dibatasi permission dan scope. |
| FR-MCP-003 | Menyediakan tool create activity/note. | P0 | Validasi input dan idempotency berfungsi. |
| FR-MCP-004 | Menyediakan tool create daily summary. | P1 | Summary tersimpan dengan source/actor. |
| FR-MCP-005 | Menyediakan tool create decision proposal. | P1 | Proposal tidak otomatis approved. |
| FR-MCP-006 | Menyediakan tool retrieve project context. | P1 | Mengembalikan ringkasan, keputusan aktif, pending items, dan sumber relevan. |
| FR-MCP-007 | Menyediakan tool create issue/update non-sensitive status sesuai policy. | P2 | Permission diuji. |
| FR-MCP-008 | Menyediakan tool untuk mendapatkan schema/instructions. | P2 | Agent mengetahui format yang diharapkan. |
| FR-MCP-009 | Mengautentikasi MCP client. | P0 | Request tanpa autentikasi valid ditolak. |
| FR-MCP-010 | Mengotorisasi per tool dan project scope. | P0 | Tool tidak bisa melampaui permission. |
| FR-MCP-011 | Menyediakan audit log MCP. | P0 | Actor, tool, timestamp, result, dan correlation ID dicatat tanpa secret. |
| FR-MCP-012 | Menangani timeout, retry, dan duplicate execution. | P0 | Retry tidak membuat duplicate record. |
| FR-MCP-013 | Mengembalikan error terstruktur. | P1 | Agent dapat memahami invalid input/unauthorized/not found/conflict/server error. |
| FR-MCP-014 | Mendukung revoke/rotate credential. | P0 | Credential lama tidak lagi berlaku setelah revoke/rotation. |
| FR-MCP-015 | Membatasi ukuran payload dan hasil. | P1 | Request berukuran berlebihan ditolak/di-truncate dengan jelas. |

## 6.11 Settings, Security, and Administration

| ID | Requirement | Priority | Acceptance summary |
|---|---|---:|---|
| FR-SEC-001 | Autentikasi owner. | P0 | Halaman privat tidak dapat diakses anonim. |
| FR-SEC-002 | Session management aman. | P0 | Logout, expiry, cookie/security policy diuji. |
| FR-SEC-003 | Permission checks di backend. | P0 | UI hiding saja tidak dianggap security control. |
| FR-SEC-004 | Secret tidak disimpan di source code atau knowledge content. | P0 | Secret menggunakan env/secret mechanism yang sesuai. |
| FR-SEC-005 | Menyediakan pengelolaan trusted agents. | P1 | Agent dapat diberi/revoke akses. |
| FR-SEC-006 | Audit trail untuk operasi sensitif. | P0 | Event tercatat dan tidak dapat dimanipulasi lewat UI biasa. |
| FR-SEC-007 | Backup dan restore. | P0 | Restore diuji sebelum production acceptance. |
| FR-SEC-008 | Data export. | P2 | Owner dapat mengekspor data dengan format yang ditentukan. |
| FR-SEC-009 | Retention dan deletion policy. | P1 | Penghapusan memiliki konfirmasi dan jejak sesuai kebijakan. |
| FR-SEC-010 | Isolasi database SIKI. | P0 | Tidak memakai DB/volume/credential milik proyek lain. |

---

# 7. Non-Functional Requirements (NFR)

Nilai numerik berikut adalah **target awal yang diusulkan** dan perlu dikonfirmasi setelah environment/architecture review. Jangan menganggapnya sebagai SLA final sebelum diuji.

| ID | Area | Requirement / target awal |
|---|---|---|
| NFR-001 | Security | Semua endpoint privat memerlukan autentikasi; authorization divalidasi di server. |
| NFR-002 | Data isolation | Database, volume, credentials, environment config, dan backup SIKI terpisah dari proyek lain. |
| NFR-003 | Data integrity | Constraint, transaction, validation, dan migration digunakan untuk mencegah data korup. |
| NFR-004 | Auditability | Operasi penting dapat ditelusuri ke actor dan timestamp. |
| NFR-005 | Reliability | Kegagalan integrasi tidak boleh membuat catatan yang sudah tersimpan hilang. |
| NFR-006 | Backup | Backup otomatis/manual dengan jadwal, retensi, dan lokasi yang ditetapkan sebelum production. |
| NFR-007 | Recovery | Restore diuji dan prosedurnya didokumentasikan. RPO/RTO final TBD. |
| NFR-008 | Performance | Target awal halaman utama/search sederhana p95 ≤ 2.5 detik pada data uji yang disepakati; perlu benchmark. |
| NFR-009 | Scalability | Struktur memungkinkan pertumbuhan catatan dan dokumen tanpa desain ulang total; kapasitas final TBD. |
| NFR-010 | UX | Layout responsive pada desktop, tablet, dan mobile. |
| NFR-011 | Accessibility | Keyboard navigation, focus state, label form, contrast, dan semantic structure diperhatikan. |
| NFR-012 | Compatibility | Browser modern Chromium/Edge/Chrome menjadi baseline awal; browser tambahan perlu diuji. |
| NFR-013 | Maintainability | Struktur modular, type/schema validation, migration, tests, dan docs wajib. |
| NFR-014 | Observability | Error log dan health check tersedia; log tidak memuat secret. |
| NFR-015 | Portability | Local development dan deployment menggunakan konfigurasi yang terdokumentasi. |
| NFR-016 | Privacy | Data personal dan data perusahaan diklasifikasikan dan dibatasi penggunaannya. |
| NFR-017 | AI transparency | Output AI membedakan sumber, fakta, inferensi, dan rekomendasi. |
| NFR-018 | Resource awareness | Resource budget disesuaikan dengan laptop 16 GB RAM dan container lain yang sudah berjalan; jangan mengasumsikan resource bebas. |

---

# 8. Information Architecture dan UI Requirements

## 8.1 Struktur navigasi

1. Dashboard
2. Workspace / Notes
3. Projects
4. Knowledge
5. Issues
6. Documentation
7. LinkedIn
8. Settings

## 8.2 Workspace layout

Arah desain yang disetujui:
- Workspace notes dengan layout tiga kolom pada layar yang memadai.
- Kolom navigasi/list catatan, area editor, dan panel detail/context.
- Pada layar kecil, panel menjadi drawer/tab/stacked layout.
- Sidebar utama dapat collapse.
- Rose-pink identity yang elegan, bukan dekorasi berlebihan.
- Light dan dark theme.
- Rich-text editor dengan dukungan Markdown.
- Autosave dengan debounce dan saved-state indicator.

## 8.3 Design system (PROPOSED)

- Gunakan semantic color tokens, bukan hardcoded warna per komponen.
- Pink/rose sebagai accent utama; warna status harus tetap memiliki makna semantik.
- Typography hierarchy konsisten.
- Spacing scale dan radius konsisten.
- Komponen minimum: button, input, textarea/editor, select, badge/status, card, modal/dialog, toast, tabs, sidebar, table/list, empty state, loading skeleton.
- Pastikan kontras warna memadai untuk kedua theme.
- Hindari ornamen yang mengganggu konten.

## 8.4 UI state wajib

Setiap halaman/data operation perlu menangani:
- Initial loading
- Empty state
- Success
- Validation error
- Permission denied
- Not found
- Network/server error
- Saving
- Saved
- Save failed
- Conflict/stale version (jika concurrent edit didukung)

---

# 9. Conceptual Data Model

Model berikut adalah baseline konseptual, bukan schema SQL final. Nama tabel/field dapat berubah setelah Phase 0.5 Database Design disetujui.

## 9.1 Entitas inti

### `users`
- id
- display_name
- email/username (sesuai auth design)
- password_hash atau auth_provider reference
- status
- created_at
- updated_at

### `projects`
- id
- name
- slug
- description
- project_type (personal/work/other)
- status
- classification
- created_at
- updated_at
- archived_at

### `agents`
- id
- name
- client_type
- status
- permission_profile
- created_at
- revoked_at

### `agent_credentials` (atau credential registry)
- id
- agent_id
- credential_hash/fingerprint (bukan plaintext secret)
- scopes
- expires_at
- revoked_at
- created_at

### `notes` / `knowledge_items`
- id
- project_id nullable
- title
- body/content
- content_format
- item_type
- information_status
- classification
- source_type
- source_reference
- actor_type
- actor_id
- occurred_at
- recorded_at
- created_at
- updated_at
- archived_at
- idempotency_key

### `decisions`
- id
- project_id
- title
- context
- options
- chosen_option
- rationale
- status
- owner_approval
- decided_at
- supersedes_id
- created_by
- created_at
- updated_at

### `issues`
- id
- project_id
- title
- description
- severity
- priority
- status
- facts
- hypotheses
- resolution
- verification_evidence
- created_at
- updated_at
- resolved_at

### `documents`
- id
- project_id
- title
- document_type
- content
- format
- status
- version
- source_manifest
- created_at
- updated_at
- approved_at

### `daily_summaries`
- id
- project_id nullable
- summary_date
- summary_content
- actor/source
- created_at
- updated_at

### `tags`, `record_tags`
- normalized tags and many-to-many associations.

### `record_relations`
- source_record_type/id
- target_record_type/id
- relation_type
- created_at

### `audit_logs`
- id
- actor_type/id
- action
- resource_type/id
- result
- correlation_id
- metadata_redacted
- created_at

### `attachments` / `source_references`
- id
- owner/project scope
- storage reference
- filename/media type/size/hash
- classification
- processing status
- created_at

### `knowledge_chunks` / `embeddings` (deferred to RAG phase)
- source record/document reference
- chunk index
- text or content reference
- embedding/model version
- index status
- timestamps

## 9.2 Data modeling rules

- UUID or other stable IDs should be selected during architecture/database design.
- Use foreign keys and appropriate indexes.
- Prefer soft archive for ordinary user-facing removal; deletion policy TBD.
- Use transactions for multi-record writes.
- Use unique constraints for idempotency where applicable.
- Avoid storing raw secrets in any entity.
- Keep event/audit history separate from editable content.
- Define retention and backup behavior for attachments and embeddings.

---

# 10. High-Level Architecture

## 10.1 Logical components

1. **Web frontend** — dashboard, projects, notes, knowledge, issues, documentation, LinkedIn, settings.
2. **Backend API** — business logic, authentication, authorization, validation, search, workflows.
3. **SIKI PostgreSQL** — dedicated database instance for SIKI only.
4. **MCP server** — controlled agent-facing interface to backend capabilities.
5. **Knowledge processing worker** — document parsing, normalization, summaries, metadata extraction; phase-based.
6. **Search subsystem** — keyword search first; semantic/vector search in RAG phase.
7. **File/object storage** — attachment storage; exact approach TBD.
8. **Observability and backup** — logs, health checks, backup, restore.

## 10.2 Isolation architecture

```text
Windows Development Machine
|
+-- Existing project containers (DO NOT MODIFY)
|   +-- Allure / Alphamax services and databases
|   +-- Existing Adminer and other services
|
+-- SIKI isolated stack (to be designed and approved)
    +-- SIKI Web / Frontend
    +-- SIKI Backend API
    +-- SIKI MCP Server
    +-- SIKI Worker (when needed)
    +-- Dedicated PostgreSQL container
    +-- Dedicated persistent volume
    +-- Dedicated internal Docker network
    +-- Dedicated credentials and environment config
    +-- Dedicated backup/restore process
```

**Important:** This is a logical target diagram. It does not authorize container creation. Existing host ports are occupied (including 5432 and 8080 at the time of the Phase 0.2 audit); the SIKI port plan must be checked and approved before implementation.

## 10.3 Environment separation

- Development: local, synthetic/test data, safe credentials.
- Test: isolated test database and test credentials.
- Production: separate configuration, secrets, backups, and access controls.
- Do not copy production confidential data to development without explicit authorization and sanitization.
- No destructive action against existing Docker resources.

## 10.4 Technology selection gate

The following must be evaluated and documented, not assumed:
- Frontend framework and build tool.
- Backend framework/runtime.
- API style and schema validation.
- ORM/query layer and migration tool.
- PostgreSQL version.
- Authentication/session mechanism.
- Rich text/Markdown editor.
- MCP SDK/runtime and transport.
- Background job/queue approach.
- Document parser libraries.
- Search engine/vector extension or service.
- File storage.
- Test framework.
- Deployment method and reverse proxy/domain.

Selection criteria:
1. Fit with local-first workflow.
2. Maintainability and documentation quality.
3. Compatibility with MCP.
4. Security maturity.
5. Resource usage on 16 GB RAM machine with existing containers.
6. Backup/restore simplicity.
7. Low operational cost.
8. Avoid unnecessary services and complexity.

---

# 11. Integrations

## 11.1 MCP clients

Potential clients include Anti-Gravity, GPT, Gemini, Claude, and other agents. Each connection is conditional on supported MCP transport, client capability, and explicit owner configuration.

## 11.2 Source integrations — future/controlled

Potential future sources:
- Git repositories and commit metadata.
- Project files and Markdown documentation.
- Workflow exports (e.g., n8n JSON) where explicitly selected.
- Test reports and execution reports.
- Conversation summaries manually or agent-submitted.
- Other APIs/connectors with explicit authorization.

Do not claim SIKI can automatically inspect a source until an integration is implemented, tested, and authorized.

## 11.3 Integration contract

Each integration must define:
- Source and owner.
- Purpose.
- Read/write scope.
- Authentication method.
- Data classification.
- Field mapping.
- Retry/idempotency.
- Rate/size limits.
- Error behavior.
- Audit trail.
- Revocation procedure.

---

# 12. AI and Knowledge Quality Rules

1. Source-backed claims must include references where possible.
2. Distinguish direct facts from inference.
3. Never promote an agent suggestion to an owner decision without approval.
4. Preserve conflicting or superseded information.
5. Mark missing data explicitly.
6. Do not generate technical documentation from assumptions.
7. Do not include confidential work details in LinkedIn drafts by default.
8. Summaries should be concise but preserve decisions, rationale, tests, blockers, and next steps.
9. Retrieval must obey project permissions and classification.
10. User must be able to correct inaccurate records.
11. AI-generated content must remain labeled as draft until reviewed.
12. If a model or external API is later used, provider, data transfer, retention, cost, and privacy implications must be reviewed first.

---

# 13. Error Handling and Edge Cases

| Case | Expected behavior |
|---|---|
| Required field missing | Reject with field-level validation error. |
| Invalid project ID | Return not found/validation error; do not create orphan record. |
| Duplicate MCP retry | Return existing result or conflict using idempotency strategy; do not duplicate. |
| Agent unauthorized | Reject and log safely. |
| Agent revoked | Reject immediately after revocation takes effect. |
| Database unavailable | Return controlled error; do not claim save success. |
| Partial operation failure | Transaction rollback or explicit partial result; never silently report full success. |
| Source unavailable | Save record with source status unavailable if allowed; do not invent source contents. |
| Conflicting information | Preserve both records and mark conflict. |
| Empty search result | Show no-result state and allow query refinement. |
| AI has insufficient evidence | State insufficient evidence and list missing sources. |
| Attachment unsupported | Reject safely and explain accepted types/limits. |
| File too large | Reject before expensive processing. |
| Autosave race | Use versioning/debounce/request ordering to avoid older content overwriting newer content. |
| Worker failure | Preserve source record and allow retry. |
| Backup failure | Alert/log; do not mark backup successful. |
| Restore failure | Stop rollout and follow recovery procedure. |
| Cross-project query | Enforce authorization at query/retrieval layer. |
| Delete request | Require owner confirmation and apply defined retention policy. |

---

# 14. Acceptance Criteria — Product-Level

SIKI MVP is acceptable only when all P0 criteria pass:

- [ ] Owner can authenticate and log out safely.
- [ ] Owner can create and manage projects.
- [ ] Owner can create/edit notes and activities.
- [ ] Notes have type, status, actor/source, and timestamps.
- [ ] Manual and MCP capture both work.
- [ ] MCP authentication and tool-level authorization work.
- [ ] Duplicate MCP retry does not create duplicate records.
- [ ] Agent suggestions are not automatically treated as approved decisions.
- [ ] Decision history is preserved.
- [ ] Search results respect permission and project scope.
- [ ] Sensitive operations require owner approval.
- [ ] Audit log captures critical operations without exposing secrets.
- [ ] SIKI uses its own isolated PostgreSQL instance and persistent volume.
- [ ] Existing project databases/containers remain untouched.
- [ ] Backup and restore are successfully tested.
- [ ] Error, empty, loading, and save states are handled.
- [ ] Core documentation and deployment/runbook exist.
- [ ] Critical security and data-integrity tests pass.
- [ ] Owner completes UAT and explicitly approves MVP.

---

# 15. Testing Strategy

## 15.1 Test layers

- Unit tests: validators, service logic, permission rules, transformations.
- Integration tests: API + database, MCP + backend, worker + storage.
- Contract tests: MCP tool schemas and API schemas.
- UI tests: critical user journeys and responsive behavior.
- Security tests: auth, authorization, injection, secret exposure, cross-project access.
- Data integrity tests: transactions, idempotency, migration, archive/delete, audit.
- Backup/restore tests: full recovery into an isolated target.
- Performance tests: search, dashboard, note list, MCP read/write.
- UAT: owner validates actual workflow.

## 15.2 Minimum test scenarios

1. Create note manually with valid data.
2. Reject note with missing required fields.
3. Edit note and confirm autosave.
4. Refresh page after save; content remains.
5. Create activity through MCP.
6. Retry same MCP request; no duplicate.
7. Search by keyword.
8. Filter by project and type.
9. Attempt unauthorized read/write.
10. Agent attempts to approve decision; operation is rejected.
11. Owner approves decision; audit record exists.
12. Supersede decision; old decision remains visible in history.
13. Search across projects with restricted access; no leakage.
14. Database temporarily unavailable; UI shows failure and does not claim success.
15. Backup and restore; record counts and representative content match.
16. Mobile layout: create/read note.
17. Dark theme: text/status remains readable.
18. LinkedIn draft includes sources and blocks/warns confidential content.
19. Documentation draft flags missing information.
20. RAG answer cites sources or states insufficient evidence.

---

# 16. Release and Deployment Requirements

## 16.1 Deployment readiness

- Architecture and environment decisions approved.
- Production configuration documented.
- Secrets provisioned outside source control.
- Database migrations reviewed and tested.
- Backup schedule and retention approved.
- Restore drill completed.
- HTTPS and authentication configured.
- Health checks and logs available.
- Rollback procedure documented.
- Admin access restricted.
- No open P0 security/data-integrity issue.
- Owner signs off deployment.

## 16.2 Operational runbook

Must document:
- Start/stop/restart procedure.
- Health check.
- Log inspection.
- Migration procedure.
- Backup creation.
- Restore procedure.
- Credential rotation.
- MCP client setup/revoke.
- Upgrade procedure.
- Rollback procedure.
- Incident response and data recovery.

## 16.3 Backup policy fields to decide

- Frequency: TBD.
- Retention: TBD.
- Backup destination: TBD.
- Encryption: required; mechanism TBD.
- Restore test frequency: TBD.
- RPO: TBD.
- RTO: TBD.
- Off-device/off-site copy: TBD.

---

# 17. Project Governance and Change Control

## 17.1 Development workflow

1. Owner approves phase/subphase scope.
2. Agent inspects current state before editing.
3. Agent performs only the approved scope.
4. Agent runs tests/validation.
5. Agent updates documentation and changelog.
6. Agent reports files changed, commands, tests, results, risks, and pending items.
7. Owner reviews and selects:
   - **Approve** — subphase accepted.
   - **Revise** — corrections required; same subphase remains open.
   - **Block** — work cannot proceed due to risk/dependency/uncertainty.
8. Commit is allowed only after validation and owner approval according to repository policy.
9. Next subphase starts only after explicit instruction.

## 17.2 Definition of Done for every subphase

- Scope completed; no unrelated changes.
- Requirements and acceptance criteria met.
- Tests/validation executed and results reported.
- No unexplained failing test.
- Security/data-integrity impact considered.
- Documentation/status/changelog updated.
- Changed files listed.
- Known limitations and pending items listed.
- No destructive action outside approved scope.
- Owner approval recorded.

## 17.3 Change request

Any change to approved requirements must document:
- Original requirement.
- Requested change.
- Reason.
- Impact on architecture/data/security/cost/effort.
- Dependencies.
- Revised acceptance criteria.
- Owner approval.

## 17.4 Work cadence

No fixed overall deadline. Planning preference: at least one approved subphase per week when practical. Quality, data integrity, and security take priority over speed.

---

# 18. Roadmap Overview

The roadmap below preserves the agreed product sequence. Phase 0 is preparation and governance; product implementation starts at Phase 1.

| Phase | Name | Main outcome | Status |
|---|---|---|---|
| 0 | Discovery, governance, requirements, architecture | Approved baseline and implementation readiness | In progress; 0.1 approved, 0.2 verification pending |
| 1 | Database | Isolated SIKI database and tested schema/migrations | Not started |
| 2 | Backend | Secure API and core business logic | Not started |
| 3 | Core UI | Usable web workspace | Not started |
| 4 | MCP | Trusted agent integration | Not started |
| 5 | Knowledge Processing | Structured summaries, document processing, provenance | Not started |
| 6 | LinkedIn | Source-backed draft generator | Not started |
| 7 | RAG | Semantic retrieval and grounded Q&A | Not started |
| 8 | Testing & Hardening | Verified quality, security, recovery, UAT | Not started |
| 9 | Deployment & Operations | Controlled production release and runbook | Not started |

Detailed task IDs and subphase breakdown are in `SIKI_TASK_LIST.md`.

---

# 19. Phase 0 Current Status and Environment Constraints

## 19.1 Completed/recorded

- Phase 0.1 Project Bootstrap & Development Governance: approved.
- Project documentation baseline created.
- `.gitignore` corrected to avoid blanket exclusion of legitimate SQL source files while excluding backups/dumps and local data.
- Phase 0.2 Environment Audit report created.
- DEC-003 dedicated isolated PostgreSQL Docker instance recorded as owner-approved principle.

## 19.2 Phase 0.2 audit findings (from reported audit; verify against latest report)

- Windows 11 Home Single Language, 64-bit.
- AMD Ryzen 7 8845HS, 8 cores / 16 threads.
- 16 GB RAM; approximately 1.79 GB available at audit time.
- WD PC SN740 512 GB NVMe.
- Python 3.13.7 and 3.11 detected.
- Node.js v22.18.0 and npm 10.9.3.
- Docker 29.7.2 and Compose 5.4.0; WSL2 present.
- Existing PostgreSQL Docker containers reported on host ports 5432 and 5434.
- Adminer reported on port 8080.
- Other existing service reported on port 3000 and Alphamax web on port 5000.
- Ports 5678, 8000, and 11434 reported free at audit time.
- Existing Docker containers/volumes must not be disturbed.
- One combined Python/Node command group reportedly exited with code 1 despite readiness being reported; exact failing command needs clarification.
- Container-to-volume mappings, Adminer network relationship, and resource usage require targeted verification.
- These are historical audit findings, not guaranteed current runtime state.

## 19.3 Local environment guardrails

- Do not use existing `postgres_db` or any Allure database for SIKI.
- Do not assume port 5432 or 8080 is available.
- Do not stop/remove/recreate existing containers.
- Do not prune Docker images/volumes.
- Do not expose `.env`, passwords, tokens, or connection strings in reports.
- Check available RAM before adding services.
- Do not run migrations against an existing non-SIKI database.

---

# 20. Open Questions / Decision Register for Phase 0

These questions must be answered or explicitly deferred before the relevant implementation phase.

| ID | Decision needed | Needed by | Suggested evaluation |
|---|---|---|---|
| OQ-001 | Frontend framework | Phase 0.4 | Maintainability, responsive UI, ecosystem |
| OQ-002 | Backend framework/runtime | Phase 0.4 | MCP integration, validation, deployment |
| OQ-003 | Monorepo vs separated services | Phase 0.4 | Simplicity vs independent services |
| OQ-004 | PostgreSQL version | Phase 0.5 | Compatibility and support |
| OQ-005 | SIKI host port and internal networking | Phase 0.5/1 | Avoid occupied ports; prefer internal service networking |
| OQ-006 | ORM and migration tool | Phase 0.5 | Schema safety and maintainability |
| OQ-007 | Authentication strategy | Phase 0.4 | Single-owner local-first security |
| OQ-008 | MCP transport and auth mechanism | Phase 0.4/4 | Supported clients and secure exposure |
| OQ-009 | Rich text editor | Phase 0.4/3 | Markdown fidelity, usability, license |
| OQ-010 | Attachment storage | Phase 0.4/5 | Local storage vs object storage |
| OQ-011 | Document parser support | Phase 0.4/5 | File types and resource footprint |
| OQ-012 | Semantic search/vector approach | Phase 0.4/7 | PostgreSQL extension vs separate service |
| OQ-013 | Embedding model/provider | Phase 0.4/7 | Local/privacy/cost/quality |
| OQ-014 | Local LLM or external LLM | Future | No paid LLM API is assumed for initial build |
| OQ-015 | Deployment target/domain | Phase 0.4/9 | Local-only first vs VPS/domain later |
| OQ-016 | Backup destination and retention | Phase 0.5/9 | Recovery and privacy |
| OQ-017 | Data retention/deletion policy | Phase 0.3/0.5 | Personal vs company records |
| OQ-018 | Agent credential lifecycle | Phase 0.4/4 | Issue, rotate, revoke, scope |
| OQ-019 | Exact data classification workflow | Phase 0.3/5 | Prevent confidential leakage |
| OQ-020 | Export/import format | Phase 0.3/8 | Portability and disaster recovery |

---

# 21. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Context is stored incorrectly | AI gives wrong continuation | Source provenance, status labels, owner correction |
| AI proposal mistaken as decision | Wrong implementation | Explicit approval workflow and immutable history |
| Company confidential data leaks | High privacy/business risk | Classification, default-deny external use, review |
| Existing Docker stack disrupted | Other projects fail | Dedicated SIKI stack; read-only audit; explicit approvals |
| Laptop RAM constrained | Slow development/runtime | Resource budget, phased services, monitor usage |
| MCP duplicate writes | Duplicate records | Idempotency and request correlation |
| Unauthorized agent access | Data exposure/modification | Authentication, scopes, revocation, audit |
| RAG returns wrong source | Misleading answers | Permission-aware retrieval, citations, evaluation |
| Backup cannot restore | Data loss | Scheduled restore drills and documented recovery |
| Scope expands too quickly | Delays/complexity | MVP gates, subphase scope, change control |
| Documentation becomes stale | Incorrect instructions | Versioning and docs updates as Definition of Done |
| AI provider data transfer | Privacy/cost | Provider review and explicit approval |

---

# 22. Product Success Metrics

Initial metrics are proposals; baseline and target values require owner approval.

- Percentage of important work sessions captured.
- Percentage of notes with project, type, actor, and source metadata.
- Time required to retrieve a prior decision or project context.
- Duplicate record rate from MCP retries.
- Percentage of AI answers with valid supporting sources.
- Number of unconfirmed facts incorrectly shown as approved (target: zero).
- Backup success rate and restore drill success.
- Number of critical permission/data-leakage defects (target: zero).
- Owner usefulness rating for summaries and documentation drafts.
- Percentage of LinkedIn draft claims traceable to approved source records.

---

# 23. Release Acceptance and Sign-off

## 23.1 Phase sign-off

Each phase requires:
- Deliverables listed and reviewed.
- Acceptance criteria passed.
- Tests and documentation complete.
- Known issues accepted or blocked.
- Owner decision recorded.

## 23.2 MVP sign-off

| Field | Value |
|---|---|
| Product version | TBD |
| Build/commit | TBD |
| Test report | TBD |
| Security review | TBD |
| Backup/restore result | TBD |
| UAT result | TBD |
| Owner decision | Pending |

## 23.3 Owner approval

- [ ] PRD reviewed.
- [ ] Scope and non-goals accepted.
- [ ] Open questions resolved or explicitly deferred.
- [ ] Architecture approved.
- [ ] Database design approved.
- [ ] MVP acceptance criteria accepted.

**Approval status:** DRAFT — NOT YET FINAL  
**Next recommended action:** Complete Phase 0.2 targeted verification, then review and approve Phase 0.3 requirements baseline. Do not begin Phase 1 database implementation until Phase 0 gates are approved.
