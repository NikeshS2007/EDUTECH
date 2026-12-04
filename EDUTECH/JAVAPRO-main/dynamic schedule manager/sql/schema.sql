-- EDUTECH SQL Database Schema (For Java Review II SQL Component)

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subjects (
    subject_id INT AUTO_INCREMENT PRIMARY KEY,
    user_email VARCHAR(255) NOT NULL,
    serial_number INT NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    exam_date DATE NOT NULL,
    initial_mastery DOUBLE NOT NULL,
    favorability_index INT NOT NULL CHECK (favorability_index BETWEEN 1 AND 3),
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS test_scores (
    score_id INT AUTO_INCREMENT PRIMARY KEY,
    subject_id INT NOT NULL,
    score_percentage DOUBLE NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE
);
