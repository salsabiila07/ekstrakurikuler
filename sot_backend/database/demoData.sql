-- SIM Ekstrakurikuler SD N 2 Giriharjo; MySQL 8+
-- Seed akun memakai placeholder hash. Ganti password_hash dengan hasil bcrypt
-- sebelum login demo; jangan menyimpan password plaintext di database.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(190) NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','coach','student','principal') NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS app_config (
  config_key VARCHAR(100) PRIMARY KEY,
  config_value JSON NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS extracurriculars (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  description VARCHAR(300) NOT NULL DEFAULT '',
  coach_id VARCHAR(36) NOT NULL,
  day VARCHAR(16) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location VARCHAR(120) NOT NULL,
  quota SMALLINT UNSIGNED NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  image_url VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_extracurricular_coach FOREIGN KEY (coach_id) REFERENCES users(id),
  CONSTRAINT chk_extracurricular_quota CHECK (quota BETWEEN 1 AND 999),
  CONSTRAINT chk_extracurricular_time CHECK (end_time > start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS registrations (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  student_name VARCHAR(80) NOT NULL,
  student_class VARCHAR(30) NOT NULL,
  extracurricular_id VARCHAR(36) NOT NULL,
  registration_date DATE NOT NULL,
  status ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by VARCHAR(36) NULL,
  reviewed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_registration_student_activity (student_id, extracurricular_id),
  KEY idx_registration_status (status),
  CONSTRAINT fk_registration_student FOREIGN KEY (student_id) REFERENCES users(id),
  CONSTRAINT fk_registration_activity FOREIGN KEY (extracurricular_id) REFERENCES extracurriculars(id),
  CONSTRAINT fk_registration_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS schedules (
  id VARCHAR(36) PRIMARY KEY,
  extracurricular_id VARCHAR(36) NOT NULL,
  schedule_date DATE NOT NULL,
  day VARCHAR(16) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location VARCHAR(120) NOT NULL,
  coach_id VARCHAR(36) NOT NULL,
  status ENUM('scheduled','changed','cancelled') NOT NULL DEFAULT 'scheduled',
  change_information VARCHAR(300) NOT NULL DEFAULT '',
  is_recurring TINYINT(1) NOT NULL DEFAULT 0,
  student_class VARCHAR(30) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_schedule_date (schedule_date),
  CONSTRAINT fk_schedule_activity FOREIGN KEY (extracurricular_id) REFERENCES extracurriculars(id),
  CONSTRAINT fk_schedule_coach FOREIGN KEY (coach_id) REFERENCES users(id),
  CONSTRAINT chk_schedule_time CHECK (end_time > start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attendance (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  extracurricular_id VARCHAR(36) NOT NULL,
  schedule_id VARCHAR(36) NOT NULL,
  attendance_date DATE NOT NULL,
  attendance_status ENUM('present','permission','sick','absent') NOT NULL,
  notes VARCHAR(300) NOT NULL DEFAULT '',
  recorded_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_attendance_student_schedule (student_id, schedule_id),
  KEY idx_attendance_date (attendance_date),
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES users(id),
  CONSTRAINT fk_attendance_activity FOREIGN KEY (extracurricular_id) REFERENCES extracurriculars(id),
  CONSTRAINT fk_attendance_schedule FOREIGN KEY (schedule_id) REFERENCES schedules(id),
  CONSTRAINT fk_attendance_recorder FOREIGN KEY (recorded_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS assessments (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  extracurricular_id VARCHAR(36) NOT NULL,
  period VARCHAR(20) NOT NULL,
  skill_score DECIMAL(5,2) NULL,
  discipline_score DECIMAL(5,2) NULL,
  activity_score DECIMAL(5,2) NULL,
  development_notes VARCHAR(1000) NOT NULL DEFAULT '',
  assessed_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_assessment_student_activity_period (student_id, extracurricular_id, period),
  CONSTRAINT fk_assessment_student FOREIGN KEY (student_id) REFERENCES users(id),
  CONSTRAINT fk_assessment_activity FOREIGN KEY (extracurricular_id) REFERENCES extracurriculars(id),
  CONSTRAINT fk_assessment_coach FOREIGN KEY (assessed_by) REFERENCES users(id),
  CONSTRAINT chk_assessment_scores CHECK (
    (skill_score IS NULL OR skill_score BETWEEN 0 AND 100) AND
    (discipline_score IS NULL OR discipline_score BETWEEN 0 AND 100) AND
    (activity_score IS NULL OR activity_score BETWEEN 0 AND 100)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO users (id,name,username,email,password_hash,role,status) VALUES
('user-admin','Admin SIM','admin','admin@example.test','REPLACE_WITH_BCRYPT_HASH','admin','active'),
('demo-coach','Pembina Demo','pembina','pembina@example.test','REPLACE_WITH_BCRYPT_HASH','coach','active'),
('demo-student','Siswa Demo','siswa','siswa@example.test','REPLACE_WITH_BCRYPT_HASH','student','active'),
('demo-principal','Kepala Sekolah','kepala','kepala@example.test','REPLACE_WITH_BCRYPT_HASH','principal','active')
ON DUPLICATE KEY UPDATE name=VALUES(name), role=VALUES(role), status=VALUES(status);

INSERT INTO app_config (config_key,config_value) VALUES
('school',JSON_OBJECT('name','SD N 2 Giriharjo','timezone','Asia/Jakarta')),
('auth',JSON_OBJECT('student_signup_role','student','password_reset_response_generic',true))
ON DUPLICATE KEY UPDATE config_value=VALUES(config_value);

INSERT INTO extracurriculars (id,name,description,coach_id,day,start_time,end_time,location,quota,status,image_url) VALUES
('activity-tari','Tari','Mengekspresikan kreativitas lewat gerak dan seni.','demo-coach','Senin','15:00','16:30','Aula sekolah',30,'active','/images/tari.jpg'),
('activity-pramuka','Pramuka','Belajar mandiri, bekerja sama, dan mencintai alam.','demo-coach','Selasa','15:00','16:30','Lapangan sekolah',30,'active','/images/pramuka.jpg'),
('activity-it','IT','Mengembangkan keterampilan teknologi dan komputer.','demo-coach','Rabu','15:00','16:30','Lab komputer',30,'active','/images/IT.jpg'),
('activity-inggris','Bahasa Inggris','Berlatih kosakata dan percakapan bahasa Inggris.','demo-coach','Kamis','15:00','16:30','Ruang kelas 5',30,'active','/images/bhs ingg.jpg'),
('activity-btq','BTQ','Belajar membaca dan memahami Al-Qur’an.','demo-coach','Jumat','13:30','15:00','Ruang ibadah',30,'active','/images/BTQ.jpg')
ON DUPLICATE KEY UPDATE description=VALUES(description), coach_id=VALUES(coach_id), day=VALUES(day), start_time=VALUES(start_time), end_time=VALUES(end_time), location=VALUES(location), quota=VALUES(quota), status=VALUES(status), image_url=VALUES(image_url);

-- Satu pengajuan contoh mewakili dashboard dan alur review pendaftaran.
INSERT INTO registrations (id,student_id,student_name,student_class,extracurricular_id,registration_date,status) VALUES
('registration-demo','demo-student','Siswa Demo','Kelas 5','activity-pramuka','2026-12-04','pending')
ON DUPLICATE KEY UPDATE student_name=VALUES(student_name), student_class=VALUES(student_class), status=VALUES(status);

-- Jadwal katalog mingguan; tanggal berikut dipakai sebagai jadwal rutin contoh.
INSERT INTO schedules (id,extracurricular_id,schedule_date,day,start_time,end_time,location,coach_id,status,change_information,is_recurring,student_class) VALUES
('schedule-tari','activity-tari','2026-12-07','Senin','15:00','16:30','Aula sekolah','demo-coach','scheduled','',1,NULL),
('schedule-pramuka','activity-pramuka','2026-12-08','Selasa','15:00','16:30','Lapangan sekolah','demo-coach','scheduled','',1,NULL),
('schedule-it','activity-it','2026-12-09','Rabu','15:00','16:30','Lab komputer','demo-coach','scheduled','',1,NULL),
('schedule-inggris','activity-inggris','2026-12-10','Kamis','15:00','16:30','Ruang kelas 5','demo-coach','scheduled','',1,NULL),
('schedule-btq','activity-btq','2026-12-11','Jumat','13:30','15:00','Ruang ibadah','demo-coach','scheduled','',1,NULL)
ON DUPLICATE KEY UPDATE schedule_date=VALUES(schedule_date), status=VALUES(status), is_recurring=VALUES(is_recurring);

-- No attendance or assessment examples exist in the UI data; those tables start empty.
