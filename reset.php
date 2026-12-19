<?php

require_once "config.php";

header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required."
    ]);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode([
        "success" => false,
        "message" => "Password must be at least 6 characters."
    ]);
    exit;
}

/* Check whether email exists */
$stmt = $conn->prepare(
    "SELECT id FROM users WHERE email = ?"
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

$user = $result->fetch_assoc();
$userId = $user["id"];

/* Hash the new password */
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

/* Update password */
$update = $conn->prepare(
    "UPDATE users SET password = ? WHERE id = ?"
);

$update->bind_param("si", $hashedPassword, $userId);

if ($update->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Password updated successfully."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to update password."
    ]);
}

$stmt->close();
$update->close();
$conn->close();

?>