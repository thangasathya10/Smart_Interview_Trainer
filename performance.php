<?php

require_once "config.php";

header("Content-Type: application/json");


/* =========================================================
   CHECK LOGIN
========================================================= */

if (!isset($_SESSION["user_id"])) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "User not logged in"
    ]);

    exit;
}


$user_id = intval($_SESSION["user_id"]);


/* =========================================================
   GET LATEST PERFORMANCE REPORT
========================================================= */

$sql = "
    SELECT
        aptitude_score,
        technical_score,
        hr_score,
        overall_score,
        strengths,
        weaknesses,
        suggestions,
        generated_at
    FROM performance_reports
    WHERE user_id = ?
    ORDER BY id DESC
    LIMIT 1
";


$stmt = $conn->prepare($sql);


if (!$stmt) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database error: " . $conn->error
    ]);

    exit;
}


$stmt->bind_param("i", $user_id);

$stmt->execute();

$result = $stmt->get_result();


/* =========================================================
   CHECK REPORT
========================================================= */

if ($row = $result->fetch_assoc()) {

    echo json_encode([

        "success" => true,

        "performance" => [

            "aptitude_score" =>
                $row["aptitude_score"] !== null
                    ? floatval($row["aptitude_score"])
                    : 0,

            "technical_score" =>
                $row["technical_score"] !== null
                    ? floatval($row["technical_score"])
                    : 0,

            "hr_score" =>
                $row["hr_score"] !== null
                    ? floatval($row["hr_score"])
                    : 0,

            "overall_score" =>
                $row["overall_score"] !== null
                    ? floatval($row["overall_score"])
                    : 0,

            "strengths" =>
                $row["strengths"] ?? "",

            "weaknesses" =>
                $row["weaknesses"] ?? "",

            "suggestions" =>
                $row["suggestions"] ?? "",

            "generated_at" =>
                $row["generated_at"]

        ]

    ]);

}
else {

    echo json_encode([

        "success" => false,

        "message" =>
            "No performance report found for this user."

    ]);

}


$stmt->close();

$conn->close();

?>