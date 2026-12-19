document.addEventListener("DOMContentLoaded", function () {

    const profileForm =
        document.getElementById("profileForm");

    const passwordForm =
        document.getElementById("passwordForm");

    const profileMessage =
        document.getElementById("profileMessage");

    const passwordMessage =
        document.getElementById("passwordMessage");


    /* ==========================================
       LOAD PROFILE
    ========================================== */

    fetch("../backend/profile.php?action=get_profile")

        .then(response => response.json())

        .then(data => {

            if (data.success) {

                const profile = data.profile;


                document.getElementById("name").value =
                    profile.name || "";

                document.getElementById("email").value =
                    profile.email || "";

                document.getElementById("degree").value =
                    profile.degree || "";

                document.getElementById("cgpa").value =
                    profile.cgpa || "";

                document.getElementById("skills").value =
                    profile.skills || "";

                document.getElementById("projects").value =
                    profile.projects || "";


                /* Profile Header */

                const profileName =
                    document.getElementById("profileName");

                const profileDegree =
                    document.getElementById("profileDegree");

                const profileEmail =
                    document.getElementById("profileEmail");

                const summaryDegree =
                    document.getElementById("summaryDegree");

                const summaryCgpa =
                    document.getElementById("summaryCgpa");


                if (profileName) {
                    profileName.textContent =
                        profile.name || "Student";
                }


                if (profileDegree) {
                    profileDegree.textContent =
                        profile.degree || "BCA Student";
                }


                if (profileEmail) {
                    profileEmail.textContent =
                        profile.email || "";
                }


                if (summaryDegree) {
                    summaryDegree.textContent =
                        profile.degree || "BCA";
                }


                if (summaryCgpa) {
                    summaryCgpa.textContent =
                        profile.cgpa || "0";
                }

            } else {

                if (profileMessage) {
                    profileMessage.textContent =
                        data.message;
                }

            }

        })

        .catch(error => {

            console.error(error);

            if (profileMessage) {
                profileMessage.textContent =
                    "Unable to load profile.";
            }

        });



    /* ==========================================
       SAVE PROFILE
    ========================================== */

    if (profileForm) {

        profileForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                profileMessage.textContent = "";


                const profileData = {

                    name:
                        document.getElementById("name").value.trim(),

                    degree:
                        document.getElementById("degree").value.trim(),

                    cgpa:
                        document.getElementById("cgpa").value.trim(),

                    skills:
                        document.getElementById("skills").value.trim(),

                    projects:
                        document.getElementById("projects").value.trim()

                };


                fetch(
                    "../backend/profile.php?action=update_profile",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(profileData)
                    }
                )

                .then(response => response.json())

                .then(data => {

                    if (data.success) {

                        profileMessage.textContent =
                            "Profile updated successfully.";


                        /* Update header */

                        document.getElementById(
                            "profileName"
                        ).textContent =
                            profileData.name;


                        document.getElementById(
                            "profileDegree"
                        ).textContent =
                            profileData.degree;


                        document.getElementById(
                            "summaryDegree"
                        ).textContent =
                            profileData.degree;


                        document.getElementById(
                            "summaryCgpa"
                        ).textContent =
                            profileData.cgpa;

                    } else {

                        profileMessage.textContent =
                            data.message ||
                            "Failed to update profile.";

                    }

                })

                .catch(error => {

                    console.error(error);

                    profileMessage.textContent =
                        "Something went wrong. Please try again.";

                });

            }
        );

    }



    /* ==========================================
       CHANGE PASSWORD
    ========================================== */

    if (passwordForm) {

        passwordForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                passwordMessage.textContent = "";


                const currentPassword =
                    document.getElementById(
                        "current_password"
                    ).value;

                const newPassword =
                    document.getElementById(
                        "new_password"
                    ).value;

                const confirmPassword =
                    document.getElementById(
                        "confirm_new_password"
                    ).value;


                /* Check password */

                if (newPassword !== confirmPassword) {

                    passwordMessage.textContent =
                        "New passwords do not match.";

                    return;

                }


                if (newPassword.length < 6) {

                    passwordMessage.textContent =
                        "New password must be at least 6 characters long.";

                    return;

                }


                const passwordData = {

                    current_password:
                        currentPassword,

                    new_password:
                        newPassword,

                    confirm_new_password:
                        confirmPassword

                };


                fetch(
                    "../backend/profile.php?action=change_password",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(passwordData)
                    }
                )

                .then(response => response.json())

                .then(data => {

                    if (data.success) {

                        passwordMessage.textContent =
                            "Password updated successfully.";

                        passwordForm.reset();

                    } else {

                        passwordMessage.textContent =
                            data.message ||
                            "Failed to update password.";

                    }

                })

                .catch(error => {

                    console.error(error);

                    passwordMessage.textContent =
                        "Something went wrong. Please try again.";

                });

            }
        );

    }

});