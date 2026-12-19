/* ==========================================================
   SMART INTERVIEW TRAINER - FRONTEND LOGIC
   ========================================================== */

console.log("MY SCRIPT FILE IS RUNNING");

document.addEventListener("DOMContentLoaded", () => {

    /* ======================================================
       LOGIN FORM
       ====================================================== */

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async (e) => {

            e.preventDefault();

            const errorBox =
                document.getElementById("loginError");

            if (errorBox) {
                errorBox.textContent = "";
            }

            const formData = new FormData(loginForm);

            try {

                const res = await fetch(
                    loginForm.action,
                    {
                        method: "POST",
                        body: formData
                    }
                );

                const data = await res.json();

                if (data.success) {

                    window.location.href =
                        "dashboard.html";

                } else {

                    if (errorBox) {
                        errorBox.textContent =
                            data.message ||
                            "Invalid email or password.";
                    }
                }

            } catch (err) {

                console.error(err);

                if (errorBox) {
                    errorBox.textContent =
                        "Unable to connect to server. Please try again.";
                }
            }

        });

    }


    /* ======================================================
       REGISTER FORM
       ====================================================== */

    const registerForm =
        document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener(
            "submit",
            async (e) => {

                e.preventDefault();

                const errorBox =
                    document.getElementById(
                        "registerError"
                    );

                if (errorBox) {
                    errorBox.textContent = "";
                }

                const password =
                    document.getElementById(
                        "password"
                    ).value;

                const confirmPassword =
                    document.getElementById(
                        "confirm_password"
                    ).value;

                if (password !== confirmPassword) {

                    if (errorBox) {
                        errorBox.textContent =
                            "Passwords do not match.";
                    }

                    return;
                }

                const formData =
                    new FormData(registerForm);

                try {

                    const res = await fetch(
                        registerForm.action,
                        {
                            method: "POST",
                            body: formData
                        }
                    );

                    const data =
                        await res.json();

                    if (data.success) {

                        window.location.href =
                            "login.html";

                    } else {

                        if (errorBox) {
                            errorBox.textContent =
                                data.message ||
                                "Registration failed. Please try again.";
                        }
                    }

                } catch (err) {

                    console.error(err);

                    if (errorBox) {
                        errorBox.textContent =
                            "Unable to connect to server. Please try again.";
                    }
                }

            }
        );

    }

});