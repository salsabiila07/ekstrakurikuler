# Prompt Eksekusi Backend — Phase 1

Kerjakan **hanya Phase 1 — Foundation & DB Pool** dari `sot_backend/docs/implementation_plan.md` setelah SOT Phase 0 disetujui.

## Sumber wajib dibaca
- `AGENTS.md` dan `sot_backend/agent.md`
- `sot_backend/docs/prd.md`
- `sot_backend/docs/implementation_plan.md`
- `sot_backend/docs/API_SPECH.md`
- `sot_backend/database/demoData.sql`

## Batasan
- Gunakan Node.js + Express.js + JavaScript dan MySQL 8 melalui `mysql2/promise`; tanpa ORM.
- Implementasikan hanya fondasi yang diperlukan untuk menjalankan server dan health endpoint. Jangan memulai auth/dashboard atau phase berikutnya.
- SQL dinamis harus parameterized; pisahkan config, middleware, routes dan utilitas sebagaimana arsitektur SOT.
- Jangan mengubah dokumen SOT atau frontend.

## Langkah
1. **Inspect:** periksa `backend/`, package yang ada, lockfile, versi Node yang tersedia, serta pola repo. Laporkan rencana paling kecil sebelum mengedit.
2. **Package:** siapkan `backend/package.json` scripts start/dev sesuai kondisi repo dan dependency minimum `express`, `mysql2`, `dotenv` (tambahkan dependency hanya bila dibutuhkan; jangan ORM). Jangan menimpa setup yang valid tanpa alasan.
3. **Konfigurasi DB:** buat konfigurasi environment dan pool `mysql2/promise`, dengan host/port/user/password/database dari env, connection limit, charset utf8mb4, dan fungsi pemeriksaan koneksi. Jangan mencetak rahasia.
4. **Fondasi HTTP:** buat app/server, JSON parser, CORS sesuai konfigurasi, request id, not-found handler, dan error handler aman dengan envelope `{ success, message, data, meta }` serta error `errors` terstruktur.
5. **Health:** implementasikan `GET /api/v1/health`. Berhasil mengembalikan status layanan dan DB dalam envelope; koneksi DB gagal menghasilkan HTTP 503 tanpa detail internal.
6. **Verifikasi:** jalankan pemeriksaan yang tersedia dan sesuai Phase 1: syntax/startup check serta health saat DB tersedia; verifikasi respons 503 saat DB tidak tersedia bila dapat dilakukan. Jangan membuat tes di luar kebutuhan phase.

## Checklist
- [ ] Folder modular dasar (`config/`, `middleware/`, `routes/`, `utils/`) ada.
- [ ] Server membaca port dan konfigurasi DB dari environment.
- [ ] Pool `mysql2/promise` digunakan, tidak ada ORM.
- [ ] `GET /api/v1/health` memakai envelope terstandar dan memeriksa DB.
- [ ] 404 dan kegagalan terpetakan tanpa stack trace kepada klien.
- [ ] Hasil verifikasi dicatat, file yang berubah disebutkan.

## Stop Condition
Selesaikan laporan dengan format `STEP COMPLETED / FILES CHANGED / RESULT / TEST / ISSUES / NEXT`. **Berhenti dan tunggu approval user sebelum Phase 2.** Jangan implementasikan autentikasi, dashboard, atau master data pada eksekusi ini.
