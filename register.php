<?php
// ==========================================================
// Smart Interview Trainer - User Registration
// ==========================================================

header('Content-Type: application/json');
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.'
    ]);
    exit;
}

// ---- Collect input ----
$name            = trim($_POST['name'] ?? '');
$email           = trim($_POST['email'] ?? '');
$password        = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirm_password'] ?? '';
$degree          = trim($_POST['degree'] ?? '');
$cgpa            = trim($_POST['cgpa'] ?? '');

$skills = isset($_POST['skills']) && is_array($_POST['skills'])
    ? implode(', ', $_POST['skills'])
    : trim($_POST['skills'] ?? '');

$area_of_interest = trim($_POST['area_of_interest'] ?? '');

$projects = trim($_POST['projects'] ?? '');


// ---- Validation ----
if (
    empty($name) ||
    empty($email) ||
    empty($password) ||
    empty($degree) ||
    empty($cgpa) ||
    empty($area_of_interest)
) {
    echo json_encode([
        'success' => false,
        'message' => 'Please fill in all required fields.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Please enter a valid email address.'
    ]);
    exit;
}

if ($password !== $confirmPassword) {
    echo json_encode([
        'success' => false,
        'message' => 'Passwords do not match.'
    ]);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 6 characters long.'
    ]);
    exit;
}

if (!is_numeric($cgpa) || $cgpa < 0 || $cgpa > 10) {
    echo json_encode([
        'success' => false,
        'message' => 'Please enter a valid CGPA between 0 and 10.'
    ]);
    exit;
}


// ---- Check existing email ----
$stmt = $conn->prepare(
    'SELECT id FROM users WHERE email = ?'
);

$stmt->bind_param('s', $email);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {

    echo json_encode([
        'success' => false,
        'message' => 'An account with this email already exists.'
    ]);

    $stmt->close();
    exit;
}

$stmt->close();


// ---- Hash password ----
$hashedPassword = password_hash(
    $password,
    PASSWORD_BCRYPT
);


// ---- Insert user ----
$stmt = $conn->prepare(
    'INSERT INTO users
    (name, email, password, degree, cgpa, skills, area_of_interest, projects)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);

$stmt->bind_param(
    'ssssssss',
    $name,
    $email,
    $hashedPassword,
    $degree,
    $cgpa,
    $skills,
    $area_of_interest,
    $projects
);


// ---- Execute ----
if ($stmt->execute()) {

    echo json_encode([
        'success' => true,
        'message' => 'Registration successful! You can now log in.'
    ]);

} else {

    echo json_encode([
        'success' => false,
        'message' => 'Registration failed. Please try again.'
    ]);
}

$stmt->close();
$conn->close();

?>