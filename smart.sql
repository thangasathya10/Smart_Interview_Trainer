-- ==========================================================
-- Smart Interview Trainer - Database Schema
-- ==========================================================

CREATE DATABASE IF NOT EXISTS smart_interview_trainer;
USE smart_interview_trainer;

-- ----------------------------------------------------------
-- 1. USERS TABLE (User Management Module)
-- ----------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    degree VARCHAR(100),
    cgpa DECIMAL(3,2),
    skills TEXT,
    projects TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- 2. APTITUDE QUESTIONS TABLE (Aptitude Assessment Module)
-- ----------------------------------------------------------
CREATE TABLE aptitude_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category ENUM('quantitative', 'logical', 'verbal') NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_option ENUM('option_a', 'option_b', 'option_c', 'option_d') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- 3. APTITUDE RESULTS TABLE
-- ----------------------------------------------------------
CREATE TABLE aptitude_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category ENUM('quantitative', 'logical', 'verbal') NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- 4. INTERVIEW QUESTIONS TABLE (Interview Simulation Module)
-- ----------------------------------------------------------
CREATE TABLE interview_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    round_type ENUM('intro', 'technical', 'hr') NOT NULL,
    question_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- 5. INTERVIEW RESPONSES TABLE
-- ----------------------------------------------------------
CREATE TABLE interview_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    question_id INT,
    round_type ENUM('intro', 'technical', 'hr') NOT NULL,
    answer_text TEXT,
    input_mode ENUM('typed', 'voice') DEFAULT 'typed',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES interview_questions(id) ON DELETE SET NULL
);

-- ----------------------------------------------------------
-- 6. PERFORMANCE REPORTS TABLE (Performance Analysis + Report Module)
-- ----------------------------------------------------------
CREATE TABLE performance_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    aptitude_score DECIMAL(5,2),
    technical_score DECIMAL(5,2),
    hr_score DECIMAL(5,2),
    overall_score DECIMAL(5,2),
    strengths TEXT,
    weaknesses TEXT,
    suggestions TEXT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- 7. CAREER GUIDANCE TABLE (Career Guidance Module)
-- ----------------------------------------------------------
CREATE TABLE career_guidance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recommended_paths TEXT,
    skill_suggestions TEXT,
    resources TEXT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- 8. ADMIN TABLE (Administration Module)
-- ----------------------------------------------------------
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default admin account (username: admin / password: admin123 -- CHANGE AFTER FIRST LOGIN)
-- Password hash below corresponds to 'admin123' using PHP password_hash() with default bcrypt.
INSERT INTO admins (username, password) VALUES
('admin', '$2y$10$7EqJtq98hPqEX7fNZaFWoOhi5c9yb.6bF6r43D9NqjqM6vJKgUuAK');

-- ----------------------------------------------------------
-- Sample aptitude questions (optional starter data)
-- ----------------------------------------------------------
INSERT INTO aptitude_questions (category, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES
('quantitative', 'What is 15% of 200?', '20', '30', '25', '35', 'option_b'),
('logical', 'Find the odd one out: Dog, Cat, Fish, Chair', 'Dog', 'Cat', 'Fish', 'Chair', 'option_d'),
('verbal', 'Choose the synonym of "Happy":', 'Sad', 'Joyful', 'Angry', 'Tired', 'option_b');

-- ----------------------------------------------------------
-- Sample interview questions (optional starter data)
-- ----------------------------------------------------------
INSERT INTO interview_questions (round_type, question_text) VALUES
('intro', 'Tell me about yourself.'),
('technical', 'What is the difference between SQL and MySQL?'),
('hr', 'Why do you want to work with our company?');