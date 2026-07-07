CREATE TABLE IF NOT EXISTS users (
  username VARCHAR(64) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_patterns (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  title VARCHAR(120) NOT NULL,
  model_key VARCHAR(32) NOT NULL,
  rule_config VARCHAR(255) NOT NULL,
  cells_json LONGTEXT NOT NULL,
  generation INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_saved_patterns_username (username),
  CONSTRAINT fk_saved_patterns_user FOREIGN KEY (username) REFERENCES users(username)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  lesson_id VARCHAR(64) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_lesson_progress (username, lesson_id),
  CONSTRAINT fk_lesson_progress_user FOREIGN KEY (username) REFERENCES users(username)
);

CREATE TABLE IF NOT EXISTS test_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  test_id VARCHAR(64) NOT NULL,
  model_key VARCHAR(32) NOT NULL,
  generation INT NOT NULL,
  passed BOOLEAN NOT NULL,
  message VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_test_attempts_username (username),
  CONSTRAINT fk_test_attempts_user FOREIGN KEY (username) REFERENCES users(username)
);

CREATE TABLE IF NOT EXISTS simulation_runs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  model_key VARCHAR(32) NOT NULL,
  rule_config VARCHAR(255) NOT NULL,
  generation INT NOT NULL,
  summary VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_simulation_runs_username (username),
  CONSTRAINT fk_simulation_runs_user FOREIGN KEY (username) REFERENCES users(username)
);
