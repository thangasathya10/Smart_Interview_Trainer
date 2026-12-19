document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("resetPasswordForm");
    const message = document.getElementById("message");

    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get("email");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (newPassword !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (newPassword.length < 6) {
            message.textContent =
                "Password must be at least 6 characters.";
            return;
        }

        fetch("../backend/reset.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: newPassword
            })
        })
        .then(response => response.json())
        .then(data => {

            if (data.success) {

                message.textContent = data.message;

                setTimeout(function () {
                    window.location.href = "login.html";
                }, 1500);

            } else {

                message.textContent = data.message;

            }

        })
        .catch(error => {

            console.error(error);

            message.textContent =
                "Something went wrong. Please try again.";

        });

    });

});