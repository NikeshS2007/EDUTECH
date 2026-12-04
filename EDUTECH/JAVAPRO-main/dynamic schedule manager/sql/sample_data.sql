-- Sample Data Insertion for EDUTECH

INSERT INTO users (email, password_hash) VALUES
('student@example.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'); -- password: 'password123'

INSERT INTO subjects (user_email, serial_number, subject_name, exam_date, initial_mastery, favorability_index) VALUES
('student@example.com', 1, 'Data Structures', '2026-09-15', 4.5, 1),
('student@example.com', 2, 'Operating Systems', '2026-10-01', 7.0, 2),
('student@example.com', 3, 'Java Programming', '2026-08-20', 8.5, 3);

INSERT INTO test_scores (subject_id, score_percentage) VALUES
(1, 55.0),
(1, 62.5),
(2, 78.0),
(3, 90.0);
