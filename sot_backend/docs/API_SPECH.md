# REST API Specification

Base path `/api/v1`. JSON UTF-8. Semua endpoint selain health, login, signup, dan forgot-password memerlukan `Authorization: Bearer <JWT>` sesuai role. ID adalah string opaque. List menerima `page` dan `limit` (default 1/20, maksimum 100).

## Envelope dan Status
Berhasil: `{"success":true,"message":"OK","data":{},"meta":null}`. List memakai `meta:{page,limit,total}`. Gagal: `{"success":false,"message":"Input tidak valid","data":null,"meta":null,"errors":[{"field":"studentClass","message":"Wajib diisi"}]}`. Status: 200 baca/update, 201 create, 204 delete (tanpa body), 400 validasi, 401 token/kredensial, 403 role/scope, 404 tidak ditemukan, 409 duplikasi/konflik, 429 rate limit, 500 kesalahan tak terduga, 503 DB tidak tersedia.

## Health & Auth
`GET /health` publik; returns data `{status:"ok",database:"ok"}` (503 jika DB gagal).

`POST /auth/login` publik `{username,password}` → `{token,user:{id,name,username,role}}`.
`GET /auth/me` semua role → `{user:{id,name,username,role}}`.
`POST /auth/logout` semua role → `{loggedOut:true}`.
`POST /auth/signup` publik `{name,username,password,passwordConfirmation}` → 201 `{username}`; role selalu student.
`POST /auth/forgot-password` publik `{identifier}` → 200 `{message:"Jika akun terdaftar, instruksi reset akan dikirim."}` tanpa membocorkan keberadaan akun.

## Dashboard & Master
`GET /dashboard/mine` semua role; bentuk menyesuaikan role dan hanya data yang berhak dibaca.
`GET /extracurriculars` admin/coach/student, list `{id,name,description,coachId,coach,day,startTime,endTime,location,quota,status,image}`.
`GET /extracurriculars/:id` role sama.
`POST /extracurriculars` admin/coach; payload fields di atas tanpa id, coachId berasal dari token untuk coach; 201 object.
`PUT /extracurriculars/:id` admin/owner coach; payload sama.
`DELETE /extracurriculars/:id` admin/owner coach; 204.

## Registrations
`GET /registrations` admin query `status` (pending/accepted/rejected/all), `extracurricularId`.
`GET /registrations/mine` student; `GET /registrations/coach` coach peserta accepted dalam scope.
`POST /registrations` student payload `{extracurricularId,studentName,studentClass}` → 201.
`PATCH /registrations/:id` admin payload `{status:"accepted"}` atau rejected; response mencakup reviewer/tanggal review.
Contoh request: `{"extracurricularId":"activity-pramuka","studentName":"Siswa Demo","studentClass":"Kelas 5"}`
Contoh response create: `{"success":true,"message":"Pendaftaran dibuat","data":{"id":"registration-demo","studentId":"demo-student","studentName":"Siswa Demo","studentClass":"Kelas 5","extracurricularId":"activity-pramuka","registrationDate":"2026-12-04","status":"pending"},"meta":null}`

## Schedules
`GET /schedules` admin; `GET /schedules/mine` coach; `GET /schedules/timetable` student/principal/coach dengan scope masing-masing; `GET /schedules/mine/activities` coach.
`POST /schedules` admin/coach `{extracurricularId,date,day,startTime,endTime,location,coachId,status,changeInformation}` → 201.
`PUT /schedules/:id` admin/owner coach payload sama; `DELETE /schedules/:id` admin/owner coach.
Status: scheduled/changed/cancelled; tanggal harus cocok dengan day. Student hanya melihat kegiatan pendaftaran accepted; principal hanya baca semua.
Contoh response jadwal: `{"success":true,"message":"OK","data":[{"id":"schedule-pramuka","extracurricularId":"activity-pramuka","extracurricularName":"Pramuka","date":"2026-12-08","day":"Selasa","startTime":"15:00","endTime":"16:30","location":"Lapangan sekolah","coachId":"demo-coach","coachName":"Pembina Demo","status":"scheduled","changeInformation":"","recurring":true,"studentClass":null}],"meta":{"page":1,"limit":20,"total":1}}`

## Attendance
`GET /attendance` admin filters `extracurricularId,studentId,status,from,to`.
`GET /attendance/mine` student own history (coach may read own recorded entries).
`GET /attendance/schedules/:scheduleId` coach owner → `{schedule,students:[{studentId,studentName,studentClass,status,notes}]}`.
`PUT /attendance/schedules/:scheduleId` coach owner payload `{entries:[{studentId,status,notes}]}`; entire batch atomic/upsert.
Example: `{"entries":[{"studentId":"demo-student","status":"present","notes":""}]}`. Returned entry uses `attendanceStatus` database mapping represented as API `status`.

## Assessments
`GET /assessments` admin filters `extracurricularId,period,studentId`.
`GET /assessments/roster?extracurricularId=activity-pramuka` coach owner.
`GET /assessments/mine?extracurricularId=activity-pramuka&period=2026-S1` coach's current roster/assessments.
`PUT /assessments` coach payload `{extracurricularId,period,entries:[{studentId,skillScore,disciplineScore,activityScore,developmentNotes}]}`; atomic upsert.
Example: `{"extracurricularId":"activity-pramuka","period":"2026-S1","entries":[{"studentId":"demo-student","skillScore":85,"disciplineScore":90,"activityScore":88,"developmentNotes":"Aktif bekerja sama."}]}`.

## Reports
`GET /reports?type=participants|registrations|attendance|assessments|activities|recap&extracurricularId=&status=&from=&to=&period=&page=&limit=` admin/principal. Principal read-only. Response `data:{type,filters,rows,summary}`; dates and names follow schema/API casing. Print/PDF generation remains in frontend.

## Seed-Compatible Examples
IDs/nama pada contoh di atas tersedia dalam `database/demoData.sql`. Seed mencantumkan satu akun siswa dan satu pendaftaran pending; seed absensi/penilaian kosong sehingga contoh proses tulis menggambarkan request, bukan data tersimpan.

