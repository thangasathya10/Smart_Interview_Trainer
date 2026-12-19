document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("forgotPasswordForm");
    const message = document.getElementById("message");

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();

        if (email === "") {
            message.textContent = "Please enter your email address.";
            return;
        }

        fetch("../backend/forgot.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email
            })
        })
        .then(response => response.json())
        .then(data => {

            if (data.success) {

                message.textContent = data.message;

                // Go to reset password page
                setTimeout(function () {
                    window.location.href =
                        "reset.html?email=" +
                        encodeURIComponent(email);
                }, 1000);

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