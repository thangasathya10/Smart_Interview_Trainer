<?php

// ==========================================================
// Smart Interview Trainer - Aptitude Assessment Module
// ==========================================================

header('Content-Type: application/json');

require_once 'config.php';


// ==========================================================
// CHECK LOGIN
// ==========================================================

if (!isset($_SESSION['user_id'])) {

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Please log in first.'
    ]);

    exit;
}


$userId = (int) $_SESSION['user_id'];

$action = $_GET['action'] ?? '';

$allowedCategories = [
    'quantitative',
    'logical',
    'verbal'
];


// ==========================================================
// NORMALIZE OPTION
// ==========================================================

function normalizeOption($option)
{
    $option = strtolower(trim((string)$option));

    switch ($option) {

        case 'a':
        case 'option a':
        case 'option_a':
        case 'option-a':
        case '1':
            return 'option_a';

        case 'b':
        case 'option b':
        case 'option_b':
        case 'option-b':
        case '2':
            return 'option_b';

        case 'c':
        case 'option c':
        case 'option_c':
        case 'option-c':
        case '3':
            return 'option_c';

        case 'd':
        case 'option d':
        case 'option_d':
        case 'option-d':
        case '4':
            return 'option_d';

        default:
            return '';
    }
}


// ==========================================================
// GET QUESTIONS
// ==========================================================

if (
    $action === 'get_questions' &&
    $_SERVER['REQUEST_METHOD'] === 'GET'
) {

    $category = $_GET['category'] ?? 'quantitative';


    if (
        !in_array(
            $category,
            $allowedCategories,
            true
        )
    ) {

        echo json_encode([
            'success' => false,
            'message' => 'Invalid category.'
        ]);

        exit;
    }


    $stmt = $conn->prepare(
        'SELECT
            id,
            question_text,
            option_a,
            option_b,
            option_c,
            option_d
         FROM aptitude_questions
         WHERE category = ?
         ORDER BY id
         LIMIT 10'
    );


    if (!$stmt) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to prepare question query: ' .
                $conn->error
        ]);

        exit;
    }


    $stmt->bind_param(
        's',
        $category
    );


    if (!$stmt->execute()) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to load questions: ' .
                $stmt->error
        ]);

        $stmt->close();

        exit;
    }


    $result =
        $stmt->get_result();


    $questions = [];


    while (
        $row =
        $result->fetch_assoc()
    ) {

        $questions[] = [
            'id' =>
                (int)$row['id'],

            'question_text' =>
                $row['question_text'],

            'option_a' =>
                $row['option_a'],

            'option_b' =>
                $row['option_b'],

            'option_c' =>
                $row['option_c'],

            'option_d' =>
                $row['option_d']
        ];

    }


    $stmt->close();


    echo json_encode([
        'success' => true,
        'questions' => $questions
    ]);

    exit;
}


// ==========================================================
// SUBMIT ANSWERS
// ==========================================================

if (
    $action === 'submit' &&
    $_SERVER['REQUEST_METHOD'] === 'POST'
) {

    $rawInput =
        file_get_contents('php://input');


    $input =
        json_decode(
            $rawInput,
            true
        );


    if (!is_array($input)) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Invalid submission data.'
        ]);

        exit;
    }


    $category =
        $input['category'] ?? '';


    $answers =
        $input['answers'] ?? [];


    // ------------------------------------------------------
    // CHECK CATEGORY
    // ------------------------------------------------------

    if (
        !in_array(
            $category,
            $allowedCategories,
            true
        )
    ) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Invalid category.'
        ]);

        exit;
    }


    if (!is_array($answers)) {

        $answers = [];

    }


    // ------------------------------------------------------
    // GET QUESTIONS + CORRECT ANSWERS
    // ------------------------------------------------------

    $stmt = $conn->prepare(
        'SELECT
            id,
            correct_option
         FROM aptitude_questions
         WHERE category = ?
         ORDER BY id
         LIMIT 10'
    );


    if (!$stmt) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to prepare answer query: ' .
                $conn->error
        ]);

        exit;
    }


    $stmt->bind_param(
        's',
        $category
    );


    if (!$stmt->execute()) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to get correct answers: ' .
                $stmt->error
        ]);

        $stmt->close();

        exit;
    }


    $result =
        $stmt->get_result();


    $correctAnswers = [];


    while (
        $row =
        $result->fetch_assoc()
    ) {

        $questionId =
            (int)$row['id'];


        $correctAnswers[$questionId] =
            normalizeOption(
                $row['correct_option']
            );

    }


    $stmt->close();


    // ------------------------------------------------------
    // CHECK QUESTION COUNT
    // ------------------------------------------------------

    $total =
        count($correctAnswers);


    if ($total !== 10) {

        echo json_encode([
            'success' => false,
            'message' =>
                "There must be 10 questions in the $category category. Found $total."
        ]);

        exit;
    }


    // ------------------------------------------------------
    // CALCULATE SCORE
    // ------------------------------------------------------

    $score = 0;


    foreach (
        $correctAnswers
        as $questionId => $correctOption
    ) {

        $studentAnswer = '';


        if (
            isset(
                $answers[$questionId]
            )
        ) {

            $studentAnswer =
                normalizeOption(
                    $answers[$questionId]
                );

        }


        if (
            $studentAnswer !== '' &&
            $studentAnswer === $correctOption
        ) {

            $score++;

        }

    }


    // ------------------------------------------------------
    // PERCENTAGE
    // ------------------------------------------------------

    $percentage =
        round(
            ($score / $total) * 100
        );


    // ------------------------------------------------------
    // SAVE RESULT
    // ------------------------------------------------------

    $stmt = $conn->prepare(
        'INSERT INTO aptitude_results
        (
            user_id,
            category,
            score,
            total_questions
        )
        VALUES (?, ?, ?, ?)'
    );


    if (!$stmt) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to prepare result save: ' .
                $conn->error
        ]);

        exit;
    }


    $stmt->bind_param(
        'isii',
        $userId,
        $category,
        $score,
        $total
    );


    if (!$stmt->execute()) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to save aptitude result: ' .
                $stmt->error
        ]);

        $stmt->close();

        exit;
    }


    // ------------------------------------------------------
    // NEW RESULT ID
    // ------------------------------------------------------

    $resultId =
        (int)$stmt->insert_id;


    $stmt->close();


    // ======================================================
    // SAVE INDIVIDUAL ANSWERS
    // ======================================================

    $answerInsert =
        $conn->prepare(
            'INSERT INTO aptitude_answers
            (
                result_id,
                user_id,
                question_id,
                selected_option,
                correct_option
            )
            VALUES (?, ?, ?, ?, ?)'
        );


    if (!$answerInsert) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to prepare answer save: ' .
                $conn->error
        ]);

        exit;
    }


    foreach (
        $correctAnswers
        as $questionId => $correctOption
    ) {

        $selectedOption = null;


        if (
            isset(
                $answers[$questionId]
            )
        ) {

            $normalized =
                normalizeOption(
                    $answers[$questionId]
                );


            if ($normalized !== '') {

                $selectedOption =
                    $normalized;

            }

        }


        $answerInsert->bind_param(
            'iiiss',
            $resultId,
            $userId,
            $questionId,
            $selectedOption,
            $correctOption
        );


        if (!$answerInsert->execute()) {

            echo json_encode([
                'success' => false,
                'message' =>
                    'Unable to save answer details: ' .
                    $answerInsert->error
            ]);

            $answerInsert->close();

            exit;
        }

    }


    $answerInsert->close();


    // ======================================================
    // GET LATEST SECTION RESULTS
    // ======================================================

    $sectionResults = [

        'quantitative' => [
            'score' => 0,
            'total' => 10,
            'percentage' => 0
        ],

        'logical' => [
            'score' => 0,
            'total' => 10,
            'percentage' => 0
        ],

        'verbal' => [
            'score' => 0,
            'total' => 10,
            'percentage' => 0
        ]

    ];


    $resultStmt = $conn->prepare(
        'SELECT
            category,
            score,
            total_questions
         FROM aptitude_results
         WHERE user_id = ?
         ORDER BY id DESC'
    );


    if (!$resultStmt) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to load section results: ' .
                $conn->error
        ]);

        exit;
    }


    $resultStmt->bind_param(
        'i',
        $userId
    );


    $resultStmt->execute();


    $resultData =
        $resultStmt->get_result();


    $foundCategories = [];


    while (
        $row =
        $resultData->fetch_assoc()
    ) {

        $categoryName =
            $row['category'];


        if (
            !isset(
                $foundCategories[
                    $categoryName
                ]
            )
        ) {

            $sectionScore =
                (int)$row['score'];


            $sectionTotal =
                (int)$row['total_questions'];


            $sectionPercentage =
                $sectionTotal > 0
                    ? round(
                        (
                            $sectionScore /
                            $sectionTotal
                        ) * 100
                    )
                    : 0;


            $sectionResults[
                $categoryName
            ] = [

                'score' =>
                    $sectionScore,

                'total' =>
                    $sectionTotal,

                'percentage' =>
                    $sectionPercentage

            ];


            $foundCategories[
                $categoryName
            ] = true;

        }

    }


    $resultStmt->close();


    // ======================================================
    // OVERALL RESULT
    // ======================================================

    $overallScore = 0;

    $overallTotal = 0;


    foreach (
        $sectionResults
        as $section
    ) {

        $overallScore +=
            (int)$section['score'];


        $overallTotal +=
            (int)$section['total'];

    }


    $overallPercentage =
        $overallTotal > 0
            ? round(
                (
                    $overallScore /
                    $overallTotal
                ) * 100
            )
            : 0;


    // ======================================================
    // RETURN SUBMISSION RESULT
    // ======================================================

    echo json_encode([

        'success' =>
            true,

        'score' =>
            $score,

        'total' =>
            $total,

        'percentage' =>
            $percentage,

        'result_id' =>
            $resultId,

        'overall_score' =>
            $overallScore,

        'overall_total' =>
            $overallTotal,

        'overall_percentage' =>
            $overallPercentage,

        'sections' =>
            $sectionResults

    ]);

    exit;
}


// ==========================================================
// REVIEW APTITUDE ANSWERS
// ==========================================================

if (
    $action === 'review' &&
    $_SERVER['REQUEST_METHOD'] === 'GET'
) {

    /*
     * This query gets:
     *
     * 1. The latest quantitative result
     * 2. The latest logical result
     * 3. The latest verbal result
     *
     * for the currently logged-in user.
     *
     * Then it gets the saved answers belonging
     * to those results.
     */

    $reviewQuery = $conn->prepare(
        "SELECT

            ar.id AS result_id,
            ar.category,
            ar.user_id,

            aa.question_id,
            aa.selected_option,
            aa.correct_option,

            q.question_text,
            q.option_a,
            q.option_b,
            q.option_c,
            q.option_d

        FROM aptitude_results ar

        INNER JOIN aptitude_answers aa
            ON aa.result_id = ar.id
            AND aa.user_id = ar.user_id

        INNER JOIN aptitude_questions q
            ON q.id = aa.question_id

        WHERE ar.user_id = ?

        AND ar.id IN (

            SELECT MAX(id)

            FROM aptitude_results

            WHERE user_id = ?

            GROUP BY category

        )

        ORDER BY

            CASE ar.category

                WHEN 'quantitative'
                    THEN 1

                WHEN 'logical'
                    THEN 2

                WHEN 'verbal'
                    THEN 3

                ELSE 4

            END,

            aa.question_id"
    );


    if (!$reviewQuery) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to prepare aptitude review: ' .
                $conn->error
        ]);

        exit;
    }


    /*
     * user_id is used twice:
     *
     * First:
     *   ar.user_id = ?
     *
     * Second:
     *   latest results WHERE user_id = ?
     */

    $reviewQuery->bind_param(
        'ii',
        $userId,
        $userId
    );


    if (!$reviewQuery->execute()) {

        echo json_encode([
            'success' => false,
            'message' =>
                'Unable to load aptitude review: ' .
                $reviewQuery->error
        ]);

        $reviewQuery->close();

        exit;
    }


    $reviewResult =
        $reviewQuery->get_result();


    $questions = [];


    while (
        $row =
        $reviewResult->fetch_assoc()
    ) {

        $questions[] = [

            'result_id' =>
                (int)$row['result_id'],

            'category' =>
                $row['category'],

            'user_id' =>
                (int)$row['user_id'],

            'question_id' =>
                (int)$row['question_id'],

            'question_text' =>
                $row['question_text'],

            'option_a' =>
                $row['option_a'],

            'option_b' =>
                $row['option_b'],

            'option_c' =>
                $row['option_c'],

            'option_d' =>
                $row['option_d'],

            'selected_option' =>
                $row['selected_option'],

            'correct_option' =>
                $row['correct_option']

        ];

    }


    $reviewQuery->close();


    /*
     * If there are no saved answers, return
     * a useful message instead of silently
     * pretending everything is fine.
     */

    if (count($questions) === 0) {

        echo json_encode([
            'success' => true,
            'questions' => [],
            'message' =>
                'No saved aptitude answer details were found for the current logged-in user.'
        ]);

        exit;
    }


    // ------------------------------------------------------
    // SUCCESS
    // ------------------------------------------------------

    echo json_encode([

        'success' =>
            true,

        'questions' =>
            $questions

    ]);

    exit;
}


// ==========================================================
// UNKNOWN ACTION
// ==========================================================

echo json_encode([

    'success' =>
        false,

    'message' =>
        'Unknown action.'

]);


$conn->close();

?>