<?php
// ==========================================================
// Smart Interview Trainer - Profile Management & Password Management
// (part of User Management Module)
// ==========================================================

header('Content-Type: application/json');
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Please log in first.']);
    exit;
}

$userId = $_SERVER['REQUEST_METHOD'] === 'GET' ? $_SESSION['user_id'] : $_SESSION['user_id'];
$action = $_GET['action'] ?? '';

// ----------------------------------------------------------
// GET: Fetch current profile details
// ----------------------------------------------------------
if ($action === 'get_profile' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $conn->prepare('SELECT name, email, degree, cgpa, skills, projects FROM users WHERE id = ?');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    $stmt->close();

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'User not found.']);
        exit;
    }

    echo json_encode(['success' => true, 'profile' => $user]);
    exit;
}

// ----------------------------------------------------------
// POST: Update profile details
// ----------------------------------------------------------
if ($action === 'update_profile' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $name     = trim($input['name'] ?? '');
    $degree   = trim($input['degree'] ?? '');
    $cgpa     = trim($input['cgpa'] ?? '');
    $skills   = trim($input['skills'] ?? '');
    $projects = trim($input['projects'] ?? '');

    if (empty($name) || empty($degree) || empty($cgpa)) {
        echo json_encode(['success' => false, 'message' => 'Name, degree, and CGPA are required.']);
        exit;
    }

    if (!is_numeric($cgpa) || $cgpa < 0 || $cgpa > 10) {
        echo json_encode(['success' => false, 'message' => 'Please enter a valid CGPA between 0 and 10.']);
        exit;
    }

    $stmt = $conn->prepare(
        'UPDATE users SET name = ?, degree = ?, cgpa = ?, skills = ?, projects = ? WHERE id = ?'
    );
    $stmt->bind_param('sssssi', $name, $degree, $cgpa, $skills, $projects, $userId);

    if ($stmt->execute()) {
        $_SESSION['user_name'] = $name;
        echo json_encode(['success' => true, 'message' => 'Profile updated successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Could not update profile.']);
    }

    $stmt->close();
    exit;
}

// ----------------------------------------------------------
// POST: Change password
// ----------------------------------------------------------
if ($action === 'change_password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $currentPassword    = $input['current_password'] ?? '';
    $newPassword        = $input['new_password'] ?? '';
    $confirmNewPassword = $input['confirm_new_password'] ?? '';

    if (empty($currentPassword) || empty($newPassword) || empty($confirmNewPassword)) {
        echo json_encode(['success' => false, 'message' => 'Please fill in all password fields.']);
        exit;
    }

    if ($newPassword !== $confirmNewPassword) {
        echo json_encode(['success' => false, 'message' => 'New passwords do not match.']);
        exit;
    }

    if (strlen($newPassword) < 6) {
        echo json_encode(['success' => false, 'message' => 'New password must be at least 6 characters long.']);
        exit;
    }

    // Verify current password
    $stmt = $conn->prepare('SELECT password FROM users WHERE id = ?');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$user || !password_verify($currentPassword, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
        exit;
    }

    $hashedNewPassword = password_hash($newPassword, PASSWORD_BCRYPT);

    $stmt = $conn->prepare('UPDATE users SET password = ? WHERE id = ?');
    $stmt->bind_param('si', $hashedNewPassword, $userId);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Password updated successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Could not update password.']);
    }

    $stmt->close();
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unknown action.']);
$conn->close();
?>