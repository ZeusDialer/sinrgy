-- schema.sql
CREATE DATABASE IF NOT EXISTS recruitment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE recruitment;

-- Candidates
CREATE TABLE candidates (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(50),
  rol VARCHAR(64) DEFAULT 'Postulante',
  progress INT DEFAULT 0,
  preselected TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Test templates (definition)
CREATE TABLE test_templates (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  slug VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type ENUM('LIKERT','COGNITIVE','ROLEPLAY','MULTIPLE_CHOICE') NOT NULL DEFAULT 'LIKERT',
  weight DECIMAL(5,2) DEFAULT 1.0, -- peso para score global
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions for test templates
CREATE TABLE test_questions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  template_id BIGINT NOT NULL,
  qtext TEXT NOT NULL,
  qtype ENUM('LIKERT','OPEN','MULTIPLE') DEFAULT 'LIKERT',
  options JSON DEFAULT NULL, -- for multiple choice: JSON array
  inverted TINYINT(1) DEFAULT 0, -- for Likert inverted items
  max_points INT DEFAULT 5, -- maximum points for this question
  FOREIGN KEY (template_id) REFERENCES test_templates(id) ON DELETE CASCADE
);

-- Candidate assigned tests (subcollection)
CREATE TABLE candidate_tests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  candidate_id BIGINT NOT NULL,
  template_id BIGINT NOT NULL,
  status ENUM('Pendiente','En Progreso','Completado','En Revision') DEFAULT 'Pendiente',
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at DATETIME NULL,
  finished_at DATETIME NULL,
  total_seconds INT DEFAULT 0,
  score DECIMAL(6,2) DEFAULT 0,
  max_score DECIMAL(6,2) DEFAULT 0,
  raw_result JSON DEFAULT NULL,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
  FOREIGN KEY (template_id) REFERENCES test_templates(id) ON DELETE CASCADE
);

-- Candidate answers per question
CREATE TABLE candidate_answers (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  candidate_test_id BIGINT NOT NULL,
  question_id BIGINT NOT NULL,
  answer_text TEXT,
  numeric_value DECIMAL(8,3) NULL, -- for numeric responses
  points_awarded DECIMAL(8,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (candidate_test_id) REFERENCES candidate_tests(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES test_questions(id) ON DELETE CASCADE
);

-- Calls (if you want to store call records)
CREATE TABLE call_records (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  candidate_id BIGINT NOT NULL,
  vicidial_call_id VARCHAR(128),
  start_time DATETIME,
  end_time DATETIME,
  duration_seconds INT DEFAULT 0,
  transcript TEXT,
  analysis JSON DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);