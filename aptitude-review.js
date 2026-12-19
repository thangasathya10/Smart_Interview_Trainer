/* =========================================================
   APTITUDE ANSWER REVIEW
========================================================= */


let allQuestions = [];

let currentCategory = "all";


/* =========================================================
   PAGE LOAD
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadReview();

        setupCategoryTabs();

    }
);


/* =========================================================
   LOAD REVIEW DATA
========================================================= */

async function loadReview() {

    try {

        const response =
            await fetch(
                "../backend/aptitude.php?action=review",
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Server error: " +
                response.status
            );

        }


        const data =
            await response.json();


        console.log(
            "Aptitude review:",
            data
        );


        if (!data.success) {

            document.getElementById(
                "reviewContainer"
            ).innerHTML = `
                <div class="empty-message">
                    ${escapeHTML(
                        data.message ||
                        "Unable to load review."
                    )}
                </div>
            `;

            return;
        }


        allQuestions =
            data.questions || [];


        updateSummary();


        renderQuestions();

    }
    catch (error) {

        console.error(error);


        document.getElementById(
            "reviewContainer"
        ).innerHTML = `
            <div class="empty-message">
                Unable to load your aptitude answers.
                Please check your connection.
            </div>
        `;

    }

}


/* =========================================================
   UPDATE SUMMARY
========================================================= */

function updateSummary() {

    let correct = 0;

    let wrong = 0;

    let total =
        allQuestions.length;


    allQuestions.forEach(
        function (question) {

            const selected =
                question.selected_option;


            const correctAnswer =
                question.correct_option;


            if (
                selected &&
                selected === correctAnswer
            ) {

                correct++;

            }
            else if (
                selected &&
                selected !== correctAnswer
            ) {

                wrong++;

            }

        }
    );


    document.getElementById(
        "correctCount"
    ).textContent =
        correct;


    document.getElementById(
        "wrongCount"
    ).textContent =
        wrong;


    document.getElementById(
        "totalCount"
    ).textContent =
        total;

}


/* =========================================================
   CATEGORY TABS
========================================================= */

function setupCategoryTabs() {

    const tabs =
        document.querySelectorAll(
            ".category-tab"
        );


    tabs.forEach(
        function (tab) {

            tab.addEventListener(
                "click",
                function () {

                    tabs.forEach(
                        function (item) {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    tab.classList.add(
                        "active"
                    );


                    currentCategory =
                        tab.dataset.category;


                    renderQuestions();

                }
            );

        }
    );

}


/* =========================================================
   RENDER QUESTIONS
========================================================= */

function renderQuestions() {

    const container =
        document.getElementById(
            "reviewContainer"
        );


    let questions =
        allQuestions;


    if (
        currentCategory !==
        "all"
    ) {

        questions =
            allQuestions.filter(
                function (question) {

                    return (
                        question.category ===
                        currentCategory
                    );

                }
            );

    }


    if (questions.length === 0) {

        container.innerHTML = `
            <div class="empty-message">
                No answers available for this category.
            </div>
        `;

        return;
    }


    container.innerHTML = "";


    questions.forEach(
        function (
            question,
            index
        ) {

            container.appendChild(
                createQuestionCard(
                    question,
                    index
                )
            );

        }
    );

}


/* =========================================================
   CREATE QUESTION CARD
========================================================= */

function createQuestionCard(
    question,
    index
) {

    const card =
        document.createElement(
            "article"
        );


    card.className =
        "question-card";


    const selected =
        question.selected_option;


    const correct =
        question.correct_option;


    let isCorrect =
        selected &&
        selected === correct;


    let isWrong =
        selected &&
        selected !== correct;


    const categoryName =
        formatCategory(
            question.category
        );


    let optionsHTML = "";


    const options = [

        {
            key: "option_a",
            letter: "A",
            text: question.option_a
        },

        {
            key: "option_b",
            letter: "B",
            text: question.option_b
        },

        {
            key: "option_c",
            letter: "C",
            text: question.option_c
        },

        {
            key: "option_d",
            letter: "D",
            text: question.option_d

        }

    ];


    options.forEach(
        function (option) {

            let className =
                "review-option";


            /*
             * Correct option is always green.
             */

            if (
                option.key === correct
            ) {

                className +=
                    " correct";

            }


            /*
             * If student's answer is wrong,
             * make the selected option red.
             */

            if (
                option.key === selected &&
                option.key !== correct
            ) {

                className +=
                    " wrong";

            }


            optionsHTML += `
                <div class="${className}">

                    <div class="option-letter">
                        ${option.letter}
                    </div>

                    <div class="option-text">
                        ${escapeHTML(option.text)}
                    </div>

                </div>
            `;

        }
    );


    let resultHTML = "";


    if (isCorrect) {

        resultHTML = `
            <div class="answer-result correct-result">
                ✓ Your answer is correct.
            </div>
        `;

    }
    else if (isWrong) {

        resultHTML = `
            <div class="answer-result wrong-result">
                ✗ Your answer is wrong.
                The green option is the correct answer.
            </div>
        `;

    }
    else {

        resultHTML = `
            <div class="answer-result unanswered-result">
                ! You did not answer this question.
                The green option is the correct answer.
            </div>
        `;

    }


    card.innerHTML = `

        <div class="question-top">

            <div class="question-number">
                QUESTION ${String(
                    index + 1
                ).padStart(2, "0")}
            </div>

            <div class="category-name">
                ${categoryName}
            </div>

        </div>


        <div class="question-text">
            ${escapeHTML(
                question.question_text
            )}
        </div>


        <div class="options">
            ${optionsHTML}
        </div>


        ${resultHTML}

    `;


    return card;

}


/* =========================================================
   FORMAT CATEGORY
========================================================= */

function formatCategory(category) {

    switch (category) {

        case "quantitative":
            return "Quantitative";

        case "logical":
            return "Logical Reasoning";

        case "verbal":
            return "Verbal Ability";

        default:
            return category;

    }

}


/* =========================================================
   HTML SECURITY
========================================================= */

function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text ?? "";


    return div.innerHTML;

}


/* =========================================================
   BACK TO PERFORMANCE
========================================================= */

function goPerformance() {

    window.location.href =
        "performance.html";

}