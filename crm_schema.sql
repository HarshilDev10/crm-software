SET FOREIGN_KEY_CHECKS = 0;

-- =====================
-- DEPARTMENTS
-- =====================
CREATE TABLE departments (
  department_id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================
-- DESIGNATIONS
-- =====================
CREATE TABLE designations (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  department_id INT NOT NULL,
  status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_designation_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================
-- USERS
-- =====================
CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','user') DEFAULT 'user',
  department INT DEFAULT NULL,
  designation INT DEFAULT NULL,
  gender ENUM('MALE','FEMALE','OTHER') DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================
-- ADD USER FOREIGN KEYS
-- =====================
ALTER TABLE users
  ADD CONSTRAINT fk_user_department
    FOREIGN KEY (department) REFERENCES departments(department_id)
    ON DELETE SET NULL,
  ADD CONSTRAINT fk_user_designation
    FOREIGN KEY (designation) REFERENCES designations(id)
    ON DELETE SET NULL;

-- =====================
-- LEADS
-- =====================
CREATE TABLE leads (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  company VARCHAR(150),
  email VARCHAR(150),
  phone VARCHAR(20),
  lead_source ENUM('CALL','EMAIL','WEBSITE','SOCIAL','OTHER') DEFAULT 'OTHER',
  lead_status ENUM('NEW','IN_PROGRESS','FOLLOW_UP','CONVERTED','LOST') DEFAULT 'NEW',
  priority ENUM('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'LOW',
  description TEXT,
  assigned_to INT DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_leads_status (lead_status),
  KEY idx_leads_assigned (assigned_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE leads
  ADD CONSTRAINT fk_lead_user
    FOREIGN KEY (assigned_to) REFERENCES users(id)
    ON DELETE SET NULL;

-- =====================
-- TASKS
-- =====================
CREATE TABLE tasks (
  id INT NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('TO_DO','PENDING','IN_PROGRESS','COMPLETED') DEFAULT 'TO_DO',
  priority ENUM('LOW','MEDIUM','HIGH') DEFAULT 'MEDIUM',
  due_date DATE DEFAULT NULL,
  assigned_to INT DEFAULT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_tasks_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE tasks
  ADD CONSTRAINT fk_task_user
    FOREIGN KEY (assigned_to) REFERENCES users(id)
    ON DELETE SET NULL;

-- =====================
-- (Repeat same pattern for meetings, followups, projects, notifications, etc.)
-- =====================

SET FOREIGN_KEY_CHECKS = 1;
