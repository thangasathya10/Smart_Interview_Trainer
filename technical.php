<?php

require_once "config.php";

/*
 * Do not let MySQLi exceptions produce an HTML/500 response.
 * Always return JSON to the JavaScript frontend.
 */
mysqli_report(MYSQLI_REPORT_OFF);

header("Content-Type: application/json");


/* =========================================================
   HELPER - RETURN JSON
========================================================= */

function sendResponse($success, $message = "", $extra = [])
{
    echo json_encode(
        array_merge(
            [
                "success" => $success,
                "message" => $message
            ],
            $extra
        )
    );

    exit;
}


/* =========================================================
   CHECK LOGIN
========================================================= */

if (!isset($_SESSION["user_id"])) {

    sendResponse(
        false,
        "Please login first."
    );
}


$user_id =
    (int)$_SESSION["user_id"];


/* =========================================================
   NORMALIZE OPTION
========================================================= */

function normalizeOption($value)
{
    $value =
        strtolower(
            trim(
                (string)$value
            )
        );


    switch ($value) {

        case "0":
        case "a":
        case "option_a":
            return "option_a";

        case "1":
        case "b":
        case "option_b":
            return "option_b";

        case "2":
        case "c":
        case "option_c":
            return "option_c";

        case "3":
        case "d":
        case "option_d":
            return "option_d";

        default:
            return "";
    }
}


/* =========================================================
   GET USER
========================================================= */

$userQuery =
    $conn->prepare(
        "SELECT
            skills,
            area_of_interest
         FROM users
         WHERE id = ?"
    );


if (!$userQuery) {

    sendResponse(
        false,
        "Unable to prepare user query."
    );
}


$userQuery->bind_param(
    "i",
    $user_id
);


if (!$userQuery->execute()) {

    $error =
        $userQuery->error;

    $userQuery->close();


    sendResponse(
        false,
        "Unable to get user details: " . $error
    );
}


$userResult =
    $userQuery->get_result();


$user =
    $userResult->fetch_assoc();


$userQuery->close();


if (!$user) {

    sendResponse(
        false,
        "User not found."
    );
}


$skills =
    trim(
        $user["skills"] ?? ""
    );


$areaOfInterest =
    trim(
        $user["area_of_interest"] ?? ""
    );


/* =========================================================
   GET ACTION
========================================================= */

$action =
    $_GET["action"] ?? "";


/* =========================================================
   GET TECHNICAL QUESTIONS
========================================================= */

if ($action === "get_questions") {


    if ($areaOfInterest === "") {

        sendResponse(
            false,
            "Area of interest is not selected."
        );
    }


    /*
     * Get questions only for the selected
     * area of interest.
     */

    $questionQuery =
        $conn->prepare(
            "SELECT
                id,
                question_text,
                option_a,
                option_b,
                option_c,
                option_d,
                correct_option,
                area_of_interest
             FROM interview_questions
             WHERE round_type = 'technical'
             AND area_of_interest = ?"
        );


    if (!$questionQuery) {

        sendResponse(
            false,
            "Unable to prepare technical question query."
        );
    }


    $questionQuery->bind_param(
        "s",
        $areaOfInterest
    );


    if (!$questionQuery->execute()) {

        $error =
            $questionQuery->error;

        $questionQuery->close();


        sendResponse(
            false,
            "Unable to load technical questions: " .
            $error
        );
    }


    $questionResult =
        $questionQuery->get_result();


    $questions = [];


    while (
        $row =
        $questionResult->fetch_assoc()
    ) {

        /*
         * Convert the stored value into:
         *
         * option_a
         * option_b
         * option_c
         * option_d
         *
         * Invalid old values such as "o"
         * become an empty string.
         *
         * IMPORTANT:
         * The question is NOT removed.
         */

        $row["correct_option"] =
            normalizeOption(
                $row["correct_option"]
            );


        $questions[] =
            $row;
    }


    $questionQuery->close();


    /* =====================================================
       RANDOMIZE
    ===================================================== */

    shuffle($questions);


    /* =====================================================
       ONLY 10 QUESTIONS
    ===================================================== */

    $questions =
        array_slice(
            $questions,
            0,
            10
        );


    if (
        count($questions) === 0
    ) {

        sendResponse(
            false,
            "No technical questions found for " .
            $areaOfInterest . "."
        );
    }


    /* =====================================================
       RETURN QUESTIONS
    ===================================================== */

    sendResponse(
        true,
        "",
        [
            "skills" =>
                $skills,

            "area_of_interest" =>
                $areaOfInterest,

            "questions" =>
                $questions
        ]
    );
}


/* =========================================================
   SUBMIT TECHNICAL TEST
========================================================= */

if ($action === "submit") {


    /* =====================================================
       READ JSON INPUT
    ===================================================== */

    $rawInput =
        file_get_contents(
            "php://input"
        );


    $input =
        json_decode(
            $rawInput,
            true
        );


    if (!is_array($input)) {

        sendResponse(
            false,
            "Invalid submission data."
        );
    }


    $answers =
        $input["answers"] ?? [];


    if (!is_array($answers)) {

        sendResponse(
            false,
            "Invalid answers data."
        );
    }


    $totalQuestions =
        count($answers);


    if ($totalQuestions === 0) {

        sendResponse(
            false,
            "No answers were submitted."
        );
    }


    $answeredQuestions = 0;

    $correctAnswers = 0;


    /* =====================================================
       START TRANSACTION
    ===================================================== */

    $conn->begin_transaction();


    try {


        /* =================================================
           PROCESS EACH ANSWER
        ================================================= */

        foreach (
            $answers as $questionId => $userAnswer
        ) {


            $questionId =
                (int)$questionId;


            $userAnswer =
                trim(
                    (string)$userAnswer
                );


            if (
                $userAnswer !== ""
            ) {

                $answeredQuestions++;
            }


            /* =============================================
               GET QUESTION
            ============================================= */

            $questionQuery =
                $conn->prepare(
                    "SELECT
                        id,
                        correct_option
                     FROM interview_questions
                     WHERE id = ?
                     AND round_type = 'technical'"
                );


            if (!$questionQuery) {

                throw new Exception(
                    "Unable to prepare question query."
                );
            }


            $questionQuery->bind_param(
                "i",
                $questionId
            );


            if (
                !$questionQuery->execute()
            ) {

                $error =
                    $questionQuery->error;

                $questionQuery->close();


                throw new Exception(
                    "Unable to read question " .
                    $questionId .
                    ": " .
                    $error
                );
            }


            $result =
                $questionQuery->get_result();


            $question =
                $result->fetch_assoc();


            $questionQuery->close();


            if (!$question) {

                throw new Exception(
                    "Question ID " .
                    $questionId .
                    " was not found."
                );
            }


            /* =============================================
               NORMALIZE ANSWERS
            ============================================= */

            $selectedOption =
                normalizeOption(
                    $userAnswer
                );


            $correctOption =
                normalizeOption(
                    $question["correct_option"]
                );


            /* =============================================
               CHECK SCORE
            ============================================= */

            if (
                $selectedOption !== "" &&
                $correctOption !== "" &&
                $selectedOption ===
                $correctOption
            ) {

                $correctAnswers++;
            }


            /* =============================================
               SAVE INTERVIEW RESPONSE
            ============================================= */

            $inputMode =
                "typed";


            $responseQuery =
                $conn->prepare(
                    "INSERT INTO interview_responses
                    (
                        user_id,
                        question_id,
                        round_type,
                        answer_text,
                        input_mode
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        'technical',
                        ?,
                        ?
                    )"
                );


            if (!$responseQuery) {

                throw new Exception(
                    "Unable to prepare response insert."
                );
            }


            $responseAnswer =
                $selectedOption;


            $responseQuery->bind_param(
                "iiss",
                $user_id,
                $questionId,
                $responseAnswer,
                $inputMode
            );


            if (
                !$responseQuery->execute()
            ) {

                $error =
                    $responseQuery->error;

                $responseQuery->close();


                throw new Exception(
                    "Unable to save interview response: " .
                    $error
                );
            }


            $responseQuery->close();


            /* =============================================
               SAVE INTERVIEW ANSWER
            ============================================= */

            $answerQuery =
                $conn->prepare(
                    "INSERT INTO interview_answers
                    (
                        user_id,
                        question_id,
                        selected_option,
                        correct_option
                    )
                    VALUES
                    (
                        ?,
                        ?,
                        ?,
                        ?
                    )"
                );


            if (!$answerQuery) {

                throw new Exception(
                    "Unable to prepare answer insert."
                );
            }


            /*
             * interview_answers.correct_option is NOT NULL.
             *
             * If an old question still has the damaged
             * value "o", save "unknown" instead of causing
             * the whole test to fail.
             *
             * Once the question bank is repaired,
             * option_a/b/c/d will be saved automatically.
             */

            $savedCorrectOption =
                $correctOption !== ""
                ? $correctOption
                : "unknown";


            $savedSelectedOption =
                $selectedOption !== ""
                ? $selectedOption
                : null;


            $answerQuery->bind_param(
                "iiss",
                $user_id,
                $questionId,
                $savedSelectedOption,
                $savedCorrectOption
            );


            if (
                !$answerQuery->execute()
            ) {

                $error =
                    $answerQuery->error;

                $answerQuery->close();


                throw new Exception(
                    "Unable to save technical answer: " .
                    $error
                );
            }


            $answerQuery->close();
        }


        /* =================================================
           CALCULATE SCORE
        ================================================= */

        $score = 0;


        if (
            $totalQuestions > 0
        ) {

            $score =
                round(
                    (
                        $correctAnswers /
                        $totalQuestions
                    ) * 100,
                    2
                );
        }


        /* =================================================
           SAVE PERFORMANCE REPORT
        ================================================= */

        $reportQuery =
            $conn->prepare(
                "INSERT INTO performance_reports
                (
                    user_id,
                    technical_score
                )
                VALUES
                (
                    ?,
                    ?
                )"
            );


        if (!$reportQuery) {

            throw new Exception(
                "Unable to prepare performance report."
            );
        }


        $reportQuery->bind_param(
            "id",
            $user_id,
            $score
        );


        if (
            !$reportQuery->execute()
        ) {

            $error =
                $reportQuery->error;

            $reportQuery->close();


            throw new Exception(
                "Unable to save technical score: " .
                $error
            );
        }


        $reportQuery->close();


        /* =================================================
           COMMIT
        ================================================= */

        $conn->commit();


        /* =================================================
           SUCCESS
        ================================================= */

        sendResponse(
            true,
            "Technical interview completed successfully.",
            [
                "score" =>
                    $score,

                "total_questions" =>
                    $totalQuestions,

                "answered_questions" =>
                    $answeredQuestions,

                "correct_answers" =>
                    $correctAnswers
            ]
        );


    } catch (Throwable $e) {


        /* =================================================
           ROLLBACK
        ================================================= */

        $conn->rollback();


        sendResponse(
            false,
            $e->getMessage()
        );
    }
}


/* =========================================================
   GET TECHNICAL REVIEW
========================================================= */

if ($action === "get_review") {


    $reviewQuery =
        $conn->prepare(
            "SELECT
                ia.id,
                ia.question_id,
                ia.selected_option,
                q.question_text,
                q.option_a,
                q.option_b,
                q.option_c,
                q.option_d,
                q.correct_option
             FROM interview_answers ia
             INNER JOIN interview_questions q
                 ON ia.question_id = q.id
             WHERE ia.user_id = ?
             AND q.round_type = 'technical'
             ORDER BY ia.id DESC
             LIMIT 10"
        );


    if (!$reviewQuery) {

        sendResponse(
            false,
            "Unable to prepare technical review query."
        );
    }


    $reviewQuery->bind_param(
        "i",
        $user_id
    );


    if (
        !$reviewQuery->execute()
    ) {

        $error =
            $reviewQuery->error;

        $reviewQuery->close();


        sendResponse(
            false,
            "Unable to load technical review: " .
            $error
        );
    }


    $reviewResult =
        $reviewQuery->get_result();


    $reviewQuestions = [];


    while (
        $row =
        $reviewResult->fetch_assoc()
    ) {


        /*
         * Use the question bank's current
         * correct answer.
         */

        $row["correct_option"] =
            normalizeOption(
                $row["correct_option"]
            );


        if (
            $row["selected_option"] !== null &&
            $row["selected_option"] !== ""
        ) {

            $row["selected_option"] =
                normalizeOption(
                    $row["selected_option"]
                );
        }
        else {

            $row["selected_option"] =
                null;
        }


        $reviewQuestions[] =
            $row;
    }


    $reviewQuery->close();


    $reviewQuestions =
        array_reverse(
            $reviewQuestions
        );


    sendResponse(
        true,
        "",
        [
            "questions" =>
                $reviewQuestions
        ]
    );
}


/* =========================================================
   INVALID ACTION
========================================================= */

sendResponse(
    false,
    "Invalid request."
);

?>