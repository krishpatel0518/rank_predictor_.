-- Competitive Exam Rank Prediction and College Recommendation System
-- Creates required tables:
-- users (id, name, email, password, city)
-- exams (id, name, year, shift)
-- results (id, user_id, marks, predicted_rank)
-- colleges (id, exam_key, gate_branch, name, branch, cutoff_rank, city)

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS exams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  year INT NOT NULL,
  shift INT NOT NULL
);

CREATE TABLE IF NOT EXISTS results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  marks INT NOT NULL,
  predicted_rank INT NOT NULL,
  CONSTRAINT fk_results_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

-- Colleges / cutoffs are stored per exam (JEE_MAIN, NEET, GATE, CAT).
-- gate_branch: optional; used only for GATE (e.g. CSE vs Mechanical). NULL = applies to all GATE branches.
CREATE TABLE IF NOT EXISTS colleges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exam_key VARCHAR(32) NOT NULL,
  gate_branch VARCHAR(200) NULL,
  name VARCHAR(200) NOT NULL,
  branch VARCHAR(200) NOT NULL,
  cutoff_rank INT NOT NULL,
  city VARCHAR(100) NOT NULL
);

-- Note for XAMPP/MariaDB compatibility:
-- "CREATE INDEX IF NOT EXISTS" is not supported in many MariaDB versions.
-- Use plain CREATE INDEX statements (run once on a fresh schema).
CREATE INDEX idx_results_user_id ON results(user_id);
CREATE INDEX idx_colleges_exam_cutoff ON colleges(exam_key, cutoff_rank);

