<?php
// ==========================================================
// Smart Interview Trainer - Database Configuration
// ==========================================================

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'smart_interview_trainer');
define('DB_PORT', 3307);

// Create database connection
$conn = new mysqli(
    DB_HOST,
    DB_USER,
    DB_PASS,
    DB_NAME,
    DB_PORT
);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);

    die(json_encode([
        'success' => false,
        'message' => 'Database connection failed: ' . $conn->connect_error
    ]));
}

// UTF-8 support
$conn->set_charset('utf8mb4');

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}