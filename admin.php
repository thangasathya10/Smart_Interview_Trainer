<?php
// ==========================================================
// Smart Interview Trainer - Administration & Question Bank Module
// ==========================================================

header('Content-Type: application/json');
require_once 'config.php';

// NOTE: In production, protect this file with real admin authentication
// (e.g. $_SESSION['admin_id']) before allowing any of the actions below.
if (!isset($_SESSION['admin_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Admin login required.']);
    exit;
}

$action = $_GET['action'] ?? '';

// ----------------------------------------------------------
// GET: Fetch table rows for a given admin section
// ----------------------------------------------------------
if ($action === 'get' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $section = $_GET['section'] ?? 'users';
    $rows = [];

    switch ($section) {
        case 'users':
            $result = $conn->query('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC');
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        case 'aptitude-questions':
            $result = $conn->query('SELECT id, category, question_text, correct_option FROM aptitude_questions ORDER BY id DESC');
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        case 'technical-questions':
            $result = $conn->query("SELECT id, question_text FROM interview_questions WHERE round_type = 'technical' ORDER BY id DESC");
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        case 'hr-questions':
            $result = $conn->query("SELECT id, question_text FROM interview_questions WHERE round_type = 'hr' ORDER BY id DESC");
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        case 'assessments':
            $result = $conn->query(
                'SELECT ar.id, u.name, ar.category, ar.score, ar.total_questions, ar.taken_at
                 FROM aptitude_results ar JOIN users u ON ar.user_id = u.id
                 ORDER BY ar.taken_at DESC LIMIT 100'
            );
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        case 'reports':
            $result = $conn->query(
                'SELECT pr.id, u.name, pr.overall_score, pr.generated_at
                 FROM performance_reports pr JOIN users u ON pr.user_id = u.id
                 ORDER BY pr.generated_at DESC LIMIT 100'
            );
            while ($row = $result->fetch_assoc()) $rows[] = $row;
            break;

        default:
            echo json_encode(['success' => false, 'message' => 'Unknown section.']);
            exit;
    }

    echo json_encode(['success' => true, 'rows' => $rows]);
    exit;
}

// ----------------------------------------------------------
// POST: Add a new aptitude/technical/hr question
// ----------------------------------------------------------
if ($action === 'add_question' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $section = $input['section'] ?? '';

    if ($section === 'aptitude-questions') {
        $category = $input['category'] ?? '';
        $questionText = trim($input['question_text'] ?? '');
        $optionA = $input['option_a'] ?? '';
        $optionB = $input['option_b'] ?? '';
        $optionC = $input['option_c'] ?? '';
        $optionD = $input['option_d'] ?? '';
        $correctOption = $input['correct_option'] ?? '';

        if (empty($questionText) || empty($category) || empty($correctOption)) {
            echo json_encode(['success' => false, 'message' => 'Missing required fields.']);
            exit;
        }

        $stmt = $conn->prepare(
            'INSERT INTO aptitude_questions (category, question_text, option_a, option_b, option_c, option_d, correct_option)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->bind_param('sssssss', $category, $questionText, $optionA, $optionB, $optionC, $optionD, $correctOption);
        $success = $stmt->execute();
        $stmt->close();

        echo json_encode(['success' => $success]);
        exit;
    }

    if ($section === 'technical-questions' || $section === 'hr-questions') {
        $roundType = $section === 'technical-questions' ? 'technical' : 'hr';
        $questionText = trim($input['question_text'] ?? '');

        if (empty($questionText)) {
            echo json_encode(['success' => false, 'message' => 'Question text is required.']);
            exit;
        }

        $stmt = $conn->prepare('INSERT INTO interview_questions (round_type, question_text) VALUES (?, ?)');
        $stmt->bind_param('ss', $roundType, $questionText);
        $success = $stmt->execute();
        $stmt->close();

        echo json_encode(['success' => $success]);
        exit;
    }

    echo json_encode(['success' => false, 'message' => 'Unknown section.']);
    exit;
}

// ----------------------------------------------------------
// POST: Delete a question or user
// ----------------------------------------------------------
if ($action === 'delete' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $section = $input['section'] ?? '';
    $id = (int) ($input['id'] ?? 0);

    if ($id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid ID.']);
        exit;
    }

    $tableMap = [
        'users' => 'users',
        'aptitude-questions' => 'aptitude_questions',
        'technical-questions' => 'interview_questions',
        'hr-questions' => 'interview_questions'
    ];

    if (!isset($tableMap[$section])) {
        echo json_encode(['success' => false, 'message' => 'Unknown section.']);
        exit;
    }

    $table = $tableMap[$section];
    $stmt = $conn->prepare("DELETE FROM $table WHERE id = ?");
    $stmt->bind_param('i', $id);
    $success = $stmt->execute();
    $stmt->close();

    echo json_encode(['success' => $success]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unknown action.']);
$conn->close();
?>