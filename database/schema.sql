SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE departments (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  name TEXT NOT NULL,
  slug VARCHAR(191) NOT NULL,
  icon TEXT NULL,
  description TEXT NULL,
  latest_equipment_text TEXT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY departments_slug_unique (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE doctors (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  name TEXT NOT NULL,
  photo_url TEXT NULL,
  designation TEXT NULL,
  department_id CHAR(36) NULL,
  bio TEXT NULL,
  qualifications TEXT NULL,
  specialization TEXT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  CONSTRAINT doctors_department_fk FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE doctor_schedules (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  doctor_id CHAR(36) NULL,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes INT NOT NULL DEFAULT 20,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  CONSTRAINT doctor_schedules_doctor_fk FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE doctor_leaves (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  doctor_id CHAR(36) NULL,
  leave_date DATE NOT NULL,
  reason TEXT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  CONSTRAINT doctor_leaves_doctor_fk FOREIGN KEY (doctor_id) REFERENCES doctors(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE appointments (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  doctor_id CHAR(36) NULL,
  department_id CHAR(36) NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  patient_email TEXT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
  otp_verified TINYINT(1) DEFAULT 0,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  CONSTRAINT appointments_doctor_fk FOREIGN KEY (doctor_id) REFERENCES doctors(id),
  CONSTRAINT appointments_department_fk FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaints (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  patient_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  mr_number TEXT NULL,
  complaint_type TEXT NOT NULL,
  complaint_date DATE NOT NULL,
  message TEXT NOT NULL CHECK (CHAR_LENGTH(message) <= 2000),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved')),
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY complaints_list (is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE compliments (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  patient_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  location TEXT NULL,
  message TEXT NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY compliments_list (is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE suggestions (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  patient_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  location TEXT NULL,
  message TEXT NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY suggestions_list (is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE jobs (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  title TEXT NOT NULL,
  category TEXT NULL,
  description TEXT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE blogs (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  title TEXT NOT NULL,
  slug VARCHAR(191) NOT NULL,
  featured_image TEXT NULL,
  content LONGTEXT NOT NULL,
  published_date DATE DEFAULT (CURRENT_DATE),
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY blogs_slug_unique (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE gallery_images (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  page_category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE testimonials (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  patient_name TEXT NOT NULL,
  photo_url TEXT NULL,
  quote TEXT NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE management_team (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  photo_url TEXT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE faqs (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  department_id CHAR(36) NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  CONSTRAINT faqs_department_fk FOREIGN KEY (department_id) REFERENCES departments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE site_settings (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  `key` VARCHAR(191) NOT NULL,
  value TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY site_settings_key_unique (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admins (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  name TEXT NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY admins_email_unique (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE contact_messages (
  id CHAR(36) NOT NULL,
  patient_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY contact_messages_list (is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW feedback_all AS
SELECT id, 'complaint' AS type, patient_name, contact_number, NULL AS email, mr_number, complaint_type,
       complaint_date, NULL AS location, message, status, is_read, created_at
FROM complaints
UNION ALL
SELECT id, 'compliment', patient_name, contact_number, NULL, NULL, NULL,
       NULL, location, message, NULL, is_read, created_at
FROM compliments
UNION ALL
SELECT id, 'suggestion', patient_name, contact_number, NULL, NULL, NULL,
       NULL, location, message, NULL, is_read, created_at
FROM suggestions
UNION ALL
SELECT id, 'contact', patient_name, contact_number, email, NULL, NULL,
       NULL, NULL, message, NULL, is_read, created_at
FROM contact_messages;
CREATE TABLE doctor_photos (
  id CHAR(36) NOT NULL,
  mime_type VARCHAR(50) NOT NULL,
  data MEDIUMBLOB NOT NULL,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE job_applications (
  id CHAR(36) NOT NULL,
  job_id CHAR(36) NULL,
  job_title TEXT NOT NULL,
  applicant_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NULL,
  cv_name VARCHAR(255) NOT NULL,
  cv_mime VARCHAR(100) NOT NULL,
  cv_data MEDIUMBLOB NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY job_applications_job_email_unique (job_id, email),
  KEY job_applications_list (is_read, created_at),
  CONSTRAINT job_applications_job_fk FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;