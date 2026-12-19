<?php

require_once "config.php";

header("Content-Type: application/json");


/* ==================================================
   CHECK LOGIN
================================================== */

if (!isset($_SESSION['user_id'])) {

    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);

    exit;
}


$user_id = (int) $_SESSION['user_id'];


/* ==================================================
   GET ACTION
================================================== */

$action = $_GET['action'] ?? "";


/* ==================================================
   SAVE SELF INTRODUCTION
================================================== */

if ($action === "submit_intro") {

    $input = json_decode(
        file_get_contents("php://input"),
        true
    );


    if (!is_array($input)) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid introduction data."
        ]);

        exit;
    }


    $introduction = trim(
        (string) (
            $input['introduction'] ?? ""
        )
    );


    if ($introduction === "") {

        echo json_encode([
            "success" => false,
            "message" =>
                "Please provide your self introduction."
        ]);

        exit;
    }


    $inputMode = "voice";


    $insertQuery = $conn->prepare(
        "INSERT INTO self_introductions
        (
            user_id,
            introduction_text,
            input_mode
        )
        VALUES
        (
            ?,
            ?,
            ?
        )"
    );


    if (!$insertQuery) {

        echo json_encode([
            "success" => false,
            "message" =>
                "Unable to prepare self introduction: " .
                $conn->error
        ]);

        exit;
    }


    $insertQuery->bind_param(
        "iss",
        $user_id,
        $introduction,
        $inputMode
    );


    if (!$insertQuery->execute()) {

        $errorMessage =
            $insertQuery->error;

        $insertQuery->close();


        echo json_encode([
            "success" => false,
            "message" =>
                "Unable to save self introduction: " .
                $errorMessage
        ]);

        exit;
    }


    $insertQuery->close();


    echo json_encode([
        "success" => true,
        "message" =>
            "Self introduction saved successfully."
    ]);

    exit;
}


/* ==================================================
   GET HR QUESTIONS
================================================== */

if ($action === "get_questions") {

    $questionQuery = $conn->prepare(
        "SELECT
            id,
            question_text
         FROM hr_questions
         ORDER BY id"
    );


    if (!$questionQuery) {

        echo json_encode([
            "success" => false,
            "message" =>
                "Unable to get HR questions: " .
                $conn->error
        ]);

        exit;
    }


    $questionQuery->execute();


    $questionResult =
        $questionQuery->get_result();


    $allQuestions = [];


    while (
        $row =
        $questionResult->fetch_assoc()
    ) {

        $allQuestions[] = $row;

    }


    $questionQuery->close();


    if (count($allQuestions) === 0) {

        echo json_encode([
            "success" => false,
            "message" =>
                "No HR questions found in the database."
        ]);

        exit;
    }


    shuffle($allQuestions);


    $questions =
        array_slice(
            $allQuestions,
            0,
            10
        );


    echo json_encode([

        "success" => true,

        "questions" => $questions

    ]);

    exit;
}


/* ==================================================
   SUBMIT HR ANSWERS
================================================== */

if ($action === "submit") {

    $input = json_decode(
        file_get_contents("php://input"),
        true
    );


    if (!is_array($input)) {

        echo json_encode([
            "success" => false,
            "message" => "Invalid submission."
        ]);

        exit;
    }


    $answers =
        $input['answers'] ?? [];


    $answerModes =
        $input['answer_modes'] ?? [];


    if (!is_array($answers)) {
        $answers = [];
    }


    if (!is_array($answerModes)) {
        $answerModes = [];
    }


    /* ==================================================
       SAVE HR ANSWERS
    ================================================== */

    $savedAnswers = 0;


    foreach (
        $answers as $questionId => $answer
    ) {

        $questionId =
            (int) $questionId;


        $answer =
            trim(
                (string) $answer
            );


        if ($answer === "") {
            continue;
        }


        /* ------------------------------------------
           VERIFY QUESTION
        ------------------------------------------ */

        $checkQuery =
            $conn->prepare(
                "SELECT id
                 FROM hr_questions
                 WHERE id = ?"
            );


        if (!$checkQuery) {
            continue;
        }


        $checkQuery->bind_param(
            "i",
            $questionId
        );


        $checkQuery->execute();


        $checkResult =
            $checkQuery->get_result();


        $question =
            $checkResult->fetch_assoc();


        $checkQuery->close();


        if (!$question) {
            continue;
        }


        /* ------------------------------------------
           INPUT MODE
        ------------------------------------------ */

        $inputMode =
            $answerModes[$questionId]
            ?? "typed";


        if (
            $inputMode !== "voice" &&
            $inputMode !== "typed"
        ) {

            $inputMode = "typed";
        }


        /* ------------------------------------------
           SAVE HR ANSWER
        ------------------------------------------ */

        $insertQuery =
            $conn->prepare(
                "INSERT INTO hr_answers
                (
                    user_id,
                    question_id,
                    answer_text,
                    input_mode
                )
                VALUES
                (
                    ?,
                    ?,
                    ?,
                    ?
                )"
            );


        if (!$insertQuery) {
            continue;
        }


        $insertQuery->bind_param(
            "iiss",
            $user_id,
            $questionId,
            $answer,
            $inputMode
        );


        if ($insertQuery->execute()) {

            $savedAnswers++;

        }


        $insertQuery->close();

    }


    /* ==================================================
       CHECK SAVED ANSWERS
    ================================================== */

    if ($savedAnswers === 0) {

        echo json_encode([
            "success" => false,
            "message" =>
                "No valid HR answers were saved."
        ]);

        exit;
    }


    /* ==================================================
       GET LATEST APTITUDE RESULT
    ================================================== */

    $aptitudeScore = 0;


    $aptitudeQuery =
        $conn->prepare(
            "SELECT
                score,
                total_questions
             FROM aptitude_results
             WHERE user_id = ?
             ORDER BY id DESC
             LIMIT 1"
        );


    if ($aptitudeQuery) {

        $aptitudeQuery->bind_param(
            "i",
            $user_id
        );


        $aptitudeQuery->execute();


        $aptitudeResult =
            $aptitudeQuery->get_result();


        if (
            $aptitudeRow =
            $aptitudeResult->fetch_assoc()
        ) {

            $score =
                (int) $aptitudeRow["score"];


            $total =
                (int) $aptitudeRow["total_questions"];


            if ($total > 0) {

                $aptitudeScore =
                    round(
                        ($score / $total) * 100,
                        2
                    );

            }

        }


        $aptitudeQuery->close();

    }


    /* ==================================================
       GET LATEST TECHNICAL SCORE
    ================================================== */

    $technicalScore = 0;


    $technicalQuery =
        $conn->prepare(
            "SELECT
                technical_score
             FROM performance_reports
             WHERE user_id = ?
             AND technical_score IS NOT NULL
             ORDER BY id DESC
             LIMIT 1"
        );


    if ($technicalQuery) {

        $technicalQuery->bind_param(
            "i",
            $user_id
        );


        $technicalQuery->execute();


        $technicalResult =
            $technicalQuery->get_result();


        if (
            $technicalRow =
            $technicalResult->fetch_assoc()
        ) {

            $technicalScore =
                (float)
                $technicalRow["technical_score"];

        }


        $technicalQuery->close();

    }


    /* ==================================================
       HR SCORE
       
       Your HR module does not calculate a score.
       So keep this as NULL.
    ================================================== */

    $hrScore = null;


    /* ==================================================
       CALCULATE OVERALL SCORE
       
       Only Aptitude + Technical are numerical.
    ================================================== */

    $overallScore =
        round(
            ($aptitudeScore + $technicalScore) / 2,
            2
        );


    /* ==================================================
       STRENGTHS
    ================================================== */

    $strengths = "";


    if ($aptitudeScore >= 70) {

        $strengths .=
            "Good aptitude performance. ";

    }


    if ($technicalScore >= 70) {

        $strengths .=
            "Good technical performance. ";

    }


    $strengths .=
        "Completed HR interview practice. ";


    $strengths .=
        "Completed self introduction practice.";


    /* ==================================================
       WEAKNESSES
    ================================================== */

    $weaknesses = "";


    if ($aptitudeScore < 70) {

        $weaknesses .=
            "Practice more aptitude questions. ";

    }


    if ($technicalScore < 70) {

        $weaknesses .=
            "Practice more technical concepts and coding questions. ";

    }


    if (trim($weaknesses) === "") {

        $weaknesses =
            "Continue regular interview practice.";

    }


    /* ==================================================
       SUGGESTIONS
    ================================================== */

    $suggestions =
        "Continue practicing aptitude problems, " .
        "technical concepts and HR interview questions. " .
        "Practice your self introduction regularly.";


    /* ==================================================
       INSERT FINAL PERFORMANCE REPORT
    ================================================== */

    /*
     * IMPORTANT:
     * We DO NOT delete your old performance_reports
     * records. A new final report is added.
     */

    $reportQuery =
        $conn->prepare(
            "INSERT INTO performance_reports
            (
                user_id,
                aptitude_score,
                technical_score,
                hr_score,
                overall_score,
                strengths,
                weaknesses,
                suggestions
            )
            VALUES
            (
                ?,
                ?,
                ?,
                NULL,
                ?,
                ?,
                ?,
                ?
            )"
        );


    if (!$reportQuery) {

        echo json_encode([
            "success" => false,
            "message" =>
                "Unable to prepare performance report: " .
                $conn->error
        ]);

        exit;
    }


    $reportQuery->bind_param(
        "idddsss",
        $user_id,
        $aptitudeScore,
        $technicalScore,
        $overallScore,
        $strengths,
        $weaknesses,
        $suggestions
    );


    if (!$reportQuery->execute()) {

        $errorMessage =
            $reportQuery->error;


        $reportQuery->close();


        echo json_encode([
            "success" => false,
            "message" =>
                "Unable to save performance report: " .
                $errorMessage
        ]);

        exit;
    }


    $reportId =
        $reportQuery->insert_id;


    $reportQuery->close();


    /* ==================================================
       SUCCESS
    ================================================== */

    echo json_encode([

        "success" => true,

        "saved_answers" =>
            $savedAnswers,

        "performance_saved" =>
            true,

        "report_id" =>
            $reportId,

        "aptitude_score" =>
            $aptitudeScore,

        "technical_score" =>
            $technicalScore,

        "overall_score" =>
            $overallScore,

        "message" =>
            "HR interview completed successfully."

    ]);

    exit;
}


/* ==================================================
   INVALID REQUEST
================================================== */

echo json_encode([

    "success" => false,

    "message" =>
        "Invalid request."

]);

?>