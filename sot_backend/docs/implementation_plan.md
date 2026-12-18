# Backend Implementation Plan

Gunakan Node.js, Express.js, JavaScript, MySQL 8+ melalui `mysql2/promise`, tanpa ORM. Tiap phase mengikuti PLAN → IMPLEMENT → VERIFY → REPORT → WAIT. Berhenti setelah satu phase dan menunggu ACC/instruksi eksplisit.

## Phase 0 — SOT Approval
Review `prd.md`, `API_SPECH.md`, `database/demoData.sql`, `agent.md`; catat konflik/ambigu; jangan menulis kode sebelum SOT disetujui.

## Phase 1 — Foundation & DB Pool
Inspeksi repo/backend; siapkan package dan scripts, konfigurasi environment, pool `mysql2/promise`, middleware JSON/CORS/request-id/not-found/error, router v1, health check dan koneksi DB. Jalankan verifikasi foundation dan berhenti.

## Phase 2 — Auth & Dashboard
Implementasi repository/service/controller/routes auth, bcrypt/JWT, role middleware, signup siswa, reset request generik; dashboard role-scoped. Verifikasi izin dan envelope, lalu berhenti.

## Phase 3 — Master Data & Registrasi
CRUD ekstrakurikuler dengan ownership pembina, browse/detail, submit dan review pendaftaran. Tambahkan validasi, transaksi bila lintas tabel, lalu berhenti.

## Phase 4 — Jadwal
CRUD jadwal, timetable role-scoped, validasi hari/tanggal dan histori informasi perubahan. Kepala sekolah read-only; berhenti setelah verifikasi.

## Phase 5 — Absensi & Penilaian
Roster, batch absensi atomik, histori siswa/pembina/admin, penilaian per periode. Terapkan ownership dan transaksi; berhenti setelah verifikasi.

## Phase 6 — Reports & Integration
Laporan/filter/pagination, mapping respons kompatibel frontend, pemeriksaan seluruh role dan integrasi; berhenti setelah hasil review.

## Phase 7 — Final Verification
Jalankan pemeriksaan yang disepakati, verifikasi migrasi/seed, endpoint dan matriks izin; dokumentasikan hasil. Jangan deploy tanpa instruksi terpisah.

## Arsitektur Modular
```text
backend/
  src/
    config/          # env, database pool
    middleware/      # auth, role, validation, request id, error
    repositories/    # SQL parameterized dan pemetaan row
    services/        # aturan domain, transaksi
    controllers/     # HTTP input/output
    routes/          # router /api/v1
    utils/           # envelope, error, validation helpers
    app.js
    server.js
```
Jangan membuat layer model ORM atau memindahkan aturan domain ke controller.

