document.addEventListener("DOMContentLoaded", function () {
    loadTechnicalReview();
});


/* =========================================================
   LOAD TECHNICAL REVIEW
========================================================= */

function loadTechnicalReview() {

    const reviewContent =
        document.getElementById("reviewContent");

    reviewContent.innerHTML = `
        <div class="loading">
            Loading your technical review...
        </div>
    `;


    fetch("../backend/technical.php?action=get_review")

        .then(function (response) {

            if (!response.ok) {
                throw new Error(
                    "Server returned an error."
                );
            }

            return response.json();
        })

        .then(function (data) {

            console.log(
                "Technical Review Response:",
                data
            );


            if (!data.success) {

                reviewContent.innerHTML = `
                    <div class="error-message">
                        ${data.message || "Unable to load technical review."}
                    </div>
                `;

                return;
            }


            /* =================================================
               IMPORTANT:
               PHP returns "questions"
               NOT "review"
            ================================================= */

            const questions =
                data.questions || [];


            if (
                !Array.isArray(questions) ||
                questions.length === 0
            ) {

                reviewContent.innerHTML = `
                    <div class="error-message">
                        No technical interview answers were found.
                    </div>
                `;

                return;
            }


            displayReview(questions);
        })

        .catch(function (error) {

            console.error(
                "Technical Review Error:",
                error
            );


            reviewContent.innerHTML = `
                <div class="error-message">
                    Unable to connect to the server.
                    Please try again.
                </div>
            `;
        });
}


/* =========================================================
   DISPLAY REVIEW
========================================================= */

function displayReview(review) {

    const reviewContent =
        document.getElementById("reviewContent");


    reviewContent.innerHTML = "";


    review.forEach(function (item, index) {

        const questionNumber =
            index + 1;


        const options = [

            {
                key: "option_a",
                label: "A",
                text: item.option_a
            },

            {
                key: "option_b",
                label: "B",
                text: item.option_b
            },

            {
                key: "option_c",
                label: "C",
                text: item.option_c
            },

            {
                key: "option_d",
                label: "D",
                text: item.option_d
            }

        ];


        let optionsHTML = "";


        options.forEach(function (option) {

            let className = "option";

            let extraText = "";


            /* =================================================
               CORRECT ANSWER
            ================================================= */

            if (
                option.key ===
                item.correct_option
            ) {

                className += " correct";


                if (
                    item.selected_option ===
                    item.correct_option
                ) {

                    extraText =
                        " ✓ Your Answer";
                }
                else {

                    extraText =
                        " ✓ Correct Answer";
                }
            }


            /* =================================================
               WRONG SELECTED ANSWER
            ================================================= */

            if (
                item.selected_option &&
                option.key ===
                item.selected_option &&
                item.selected_option !==
                item.correct_option
            ) {

                className += " wrong";

                extraText =
                    " ✗ Your Answer";
            }


            optionsHTML += `
                <div class="${className}">
                    <span class="option-letter">
                        ${option.label}.
                    </span>

                    <span class="option-text">
                        ${option.text}
                    </span>

                    <span class="option-result">
                        ${extraText}
                    </span>
                </div>
            `;
        });


        /* =================================================
           ANSWER MESSAGE
        ================================================= */

        let answerMessage = "";


        if (
            !item.selected_option
        ) {

            answerMessage = `
                <div class="answer-status wrong-message">
                    ✗ You did not answer this question.
                    The green option is the correct answer.
                </div>
            `;
        }

        else if (
            item.selected_option ===
            item.correct_option
        ) {

            answerMessage = `
                <div class="answer-status correct-message">
                    ✓ Correct! Your answer is correct.
                </div>
            `;
        }

        else {

            answerMessage = `
                <div class="answer-status wrong-message">
                    ✗ Your answer is wrong.
                    The green option is the correct answer.
                </div>
            `;
        }


        /* =================================================
           QUESTION CARD
        ================================================= */

        const questionCard =
            document.createElement("div");


        questionCard.className =
            "question-card";


        questionCard.innerHTML = `

            <div class="question-number">
                Question ${questionNumber}
            </div>

            <div class="question-text">
                ${item.question_text}
            </div>

            <div class="answer-label">
                Options:
            </div>

            <div class="options-container">
                ${optionsHTML}
            </div>

            ${answerMessage}

        `;


        reviewContent.appendChild(
            questionCard
        );

    });
}


/* =========================================================
   BACK TO PERFORMANCE
========================================================= */

function goToPerformance() {

    window.location.href =
        "performance.html";
}