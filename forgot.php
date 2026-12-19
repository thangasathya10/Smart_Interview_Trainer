<?php

require_once "config.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");

if ($email === "") {
    echo json_encode([
        "success" => false,
        "message" => "Please enter your email address."
    ]);
    exit;
}

/* Check email */
$stmt = $conn->prepare(
    "SELECT id FROM users WHERE LOWER(TRIM(email)) = LOWER(?)"
);

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {

    echo json_encode([
        "success" => false,
        "message" => "Email address not found."
    ]);

    exit;
}

/* Email found */
echo json_encode([
    "success" => true,
    "message" => "Email verified successfully."
]);

$stmt->close();
$conn->close();

?>