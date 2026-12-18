# PRD Backend — SIM Ekstrakurikuler SD N 2 Giriharjo

## Product Vision
Menyediakan REST API yang aman dan konsisten untuk mengelola kegiatan ekstrakurikuler sekolah serta mendukung aplikasi frontend React yang telah disetujui.

## Problem Statement
Pendaftaran, jadwal, absensi, dan perkembangan siswa perlu dikelola terpusat dengan pembatasan akses per peran dan histori yang dapat dilaporkan.

## Goals
- Menyediakan API `/api/v1` untuk autentikasi dan semua alur domain frontend.
- Menegakkan izin admin, pembina, siswa, dan kepala sekolah pada setiap operasi.
- Menyimpan data relasional MySQL dengan query parameterized dan transaksi pada operasi multi-tabel.
- Mendukung dashboard, jadwal, histori, filter laporan, print/export di frontend.

## Non-Goals
Tidak membangun UI baru, pembayaran, chat, notifikasi, e-learning, nilai akademik, atau layanan reset password email. Reset password hanya memberi respons generik aman sesuai UI.

## Target Consumer / Actor
- Frontend React sebagai konsumen API.
- Admin mengelola master ekskul, pendaftaran, jadwal, pemantauan, dan laporan.
- Pembina mengelola kegiatan yang ditugaskan kepadanya, jadwal, absensi, dan penilaian.
- Siswa mendaftar, memantau status/jadwal, dan membaca absensi sendiri.
- Kepala sekolah membaca ringkasan, jadwal seluruh kegiatan, dan laporan.

## Database Schema Overview
`database/demoData.sql` adalah skema dan seed kanonis. Tabel operasional: `users` (4 akun demo dengan role), `app_config` (konfigurasi sekolah/auth), `extracurriculars` (lima kegiatan; seluruhnya ditugaskan ke satu pembina demo), `registrations` (nama dan kelas pada tiap pendaftaran), `schedules` (jadwal rutin/khusus dan informasi perubahan), `attendance` (unik per siswa dan jadwal), `assessments` (skor skill/disiplin/aktivitas dan catatan per periode). Foreign key menjaga relasi; status memakai enum domain. Kolom memakai snake_case dan menghindari reserved words.

## Functional Requirements
- **FR-01 Auth:** login username/email + password, JWT bearer, profil `/auth/me`, logout/invalidate sesuai strategi token yang dipilih; respons signup generik aman; signup hanya membuat role siswa; forgot-password selalu memberi pesan umum.
- **FR-02 Otorisasi:** admin, coach, student, principal diverifikasi di middleware dan service/repository scope. Coach hanya mengakses kegiatan miliknya; siswa hanya data dirinya; kepala sekolah hanya baca.
- **FR-03 Dashboard:** `/dashboard/mine` mengembalikan ringkasan sesuai peran. Admin mendapat statistik keseluruhan dan aktivitas; coach peserta/jadwal tugas; siswa status pendaftaran/jadwal diterima; principal rekap.
- **FR-04 Ekstrakurikuler:** list/detail; admin CRUD semua kegiatan; coach dapat membuat dengan dirinya sebagai coach dan mengubah/menghapus yang ditugaskan kepadanya; publik hanya landing UI (tidak membuka endpoint privat).
- **FR-05 Registrasi:** siswa mengajukan dengan `studentName` 2–80 karakter dan `studentClass` teks bebas wajib maksimal 30; cek aktivitas aktif dan duplikasi; siswa membaca miliknya; admin list/filter dan menerima/menolak; coach membaca peserta diterima untuk kegiatannya.
- **FR-06 Jadwal:** admin CRUD semua; coach baca/CRUD hanya kegiatan assigned; siswa melihat kegiatan dengan registrasi accepted; principal melihat seluruh jadwal read-only; validasi tanggal-hari, waktu, status, perubahan.
- **FR-07 Absensi:** coach membaca roster kegiatan sendiri dan menyimpan batch status `present|permission|sick|absent` dengan transaksi/upsert atomik; admin memantau/filter; siswa hanya histori sendiri.
- **FR-08 Penilaian:** coach membaca roster dan menyimpan skor 0–100 serta catatan per kegiatan/periode; admin membaca/filter seluruh data.
- **FR-09 Histori:** pendaftaran menyimpan pemroses/waktu review; jadwal menyimpan perubahan; absensi dan penilaian mempertahankan waktu pencatatan/update.
- **FR-10 Laporan:** admin dan kepala sekolah membaca laporan `participants|registrations|attendance|assessments|activities|recap` dengan filter kegiatan, status, dan rentang tanggal/periode.
- **FR-11 Health:** endpoint health memberi status layanan dan koneksi database tanpa rahasia.

## Non-Functional Requirements
- Semua input SQL memakai placeholder `?`; dilarang merangkai input pengguna ke string query.
- Transaksi untuk batch absensi/penilaian dan perubahan multi-tabel; rollback saat gagal.
- Envelope seragam `{ success, message, data, meta }`; error mempunyai `errors` terstruktur dan `data: null`.
- Pemetaan error terpusat, tanpa stack trace/SQL detail ke klien; log server menyertakan request id.
- JWT secret dan kredensial DB melalui environment; password hash bcrypt; validasi input dan rate limit autentikasi.
- MySQL 8+, `mysql2/promise`, connection pool, indeks FK/filter, pagination pada list besar.
- Waktu API konsisten ISO-8601; tanggal domain `YYYY-MM-DD`; timezone sekolah `Asia/Jakarta`.

