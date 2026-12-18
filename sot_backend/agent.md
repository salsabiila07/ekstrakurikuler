# Backend Agent Contract

## Project Identity
Backend REST API SIM Ekstrakurikuler SD N 2 Giriharjo. Stack wajib Express.js, Node.js, JavaScript, MySQL 8+ `mysql2/promise`; tanpa ORM.

## Source of Truth Priority
1. `SOT/PRD.md` frontend untuk lingkup/domain.
2. `sot_backend/docs/prd.md` untuk kebutuhan backend.
3. `sot_backend/docs/API_SPECH.md` untuk kontrak HTTP.
4. `sot_backend/database/demoData.sql` untuk schema dan data awal.
5. `sot_backend/docs/implementation_plan.md` untuk urutan kerja.
6. Instruksi agent ini untuk tata kerja backend.
Jika konflik/ambigu besar, hentikan dan minta keputusan; jangan diam-diam mengubah SOT.

## Wajib
- Kerjakan tepat satu phase pada satu waktu: PLAN → IMPLEMENT → VERIFY → REPORT → WAIT. Berhenti setelah phase hingga user menyetujui phase berikutnya.
- Baca SOT relevan sebelum setiap phase.
- Pisahkan routes, controllers, services, repositories, middleware, config, dan utils.
- Gunakan query parameterized dengan placeholder `?` untuk semua nilai dinamis.
- Gunakan transaksi untuk operasi multi-row/multi-tabel; rollback saat error.
- Enforce autentikasi, role, dan kepemilikan di server, bukan hanya menyembunyikan menu.
- Validasi payload, gunakan envelope seragam, dan jangan kirim stack trace/rahasia ke klien.
- Simpan konfigurasi sensitif di environment; hash password.

## Larangan Keras
- Dilarang ORM/query builder yang bertindak sebagai ORM.
- Dilarang SQL string concatenation/interpolasi untuk input dinamis.
- Dilarang menaruh query SQL, aturan domain, atau otorisasi di controller.
- Dilarang melewati phase gate atau mulai phase berikutnya sebelum approval.
- Dilarang memperluas fitur/mengubah kontrak SOT secara diam-diam.
- Dilarang menyimpan password plaintext atau mengekspos stack trace/kredensial.

