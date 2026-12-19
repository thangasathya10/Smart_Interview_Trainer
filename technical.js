/* =========================================
   SMART INTERVIEW TRAINER
   TECHNICAL INTERVIEW JAVASCRIPT
   ========================================= */


/* =========================================
   GLOBAL VARIABLES
   ========================================= */

let questions = [];

let currentIndex = 0;

let answers = {};

let timeLeft = 20 * 60;

let timerInterval = null;

let interviewFinished = false;


/* =========================================
   PAGE LOAD
   ========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadQuestions();

        startTimer();

    }
);


/* =========================================
   LOAD QUESTIONS
   ========================================= */

function loadQuestions() {

    fetch(
        "../backend/technical.php?action=get_questions"
    )

        .then(function (response) {

            if (!response.ok) {

                throw new Error(
                    "Server returned an error."
                );

            }

            return response.json();

        })

        .then(function (data) {

            if (!data.success) {

                showError(
                    data.message ||
                    "Unable to load technical questions."
                );

                clearInterval(
                    timerInterval
                );

                return;

            }


            /* =========================
               USER SKILLS
            ========================= */

            const userSkills =
                document.getElementById(
                    "userSkills"
                );

            if (userSkills) {

                userSkills.textContent =
                    data.skills ||
                    "Not specified";

            }


            /* =========================
               AREA OF INTEREST
            ========================= */

            const userInterest =
                document.getElementById(
                    "userInterest"
                );

            if (userInterest) {

                userInterest.textContent =
                    data.area_of_interest ||
                    "Not specified";

            }


            /* =========================
               QUESTIONS
            ========================= */

            questions =
                data.questions || [];


            /* =========================
               CHECK QUESTIONS
            ========================= */

            if (questions.length === 0) {

                showError(
                    "No technical questions are available for your selected area of interest."
                );

                clearInterval(
                    timerInterval
                );

                return;

            }


            /* =========================
               START FROM QUESTION 1
            ========================= */

            currentIndex = 0;

            renderQuestion();

        })

        .catch(function (error) {

            console.error(error);

            showError(
                "Unable to connect to the server. Please check XAMPP Apache and MySQL."
            );

            clearInterval(
                timerInterval
            );

        });

}


/* =========================================
   DISPLAY QUESTION
   ========================================= */

function renderQuestion() {

    if (questions.length === 0) {

        return;

    }


    const question =
        questions[currentIndex];


    /* =========================
       QUESTION NUMBER
    ========================= */

    const questionNumber =
        document.getElementById(
            "questionNumber"
        );

    if (questionNumber) {

        questionNumber.textContent =
            "QUESTION " +
            String(
                currentIndex + 1
            ).padStart(2, "0");

    }


    /* =========================
       QUESTION COUNTER
    ========================= */

    const questionCounter =
        document.getElementById(
            "questionCounter"
        );

    if (questionCounter) {

        questionCounter.textContent =
            "Question " +
            (currentIndex + 1) +
            " of " +
            questions.length;

    }


    /* =========================
       QUESTION TEXT
    ========================= */

    const questionText =
        document.getElementById(
            "questionText"
        );

    if (questionText) {

        questionText.textContent =
            question.question_text;

    }


    /* =========================
       OPTIONS CONTAINER
    ========================= */

    const optionsContainer =
        document.getElementById(
            "optionsContainer"
        );


    if (!optionsContainer) {

        return;

    }


    optionsContainer.innerHTML = "";


    /* =========================
       OPTIONS
    ========================= */

    const options = [

        {
            key: "option_a",
            label: "A",
            text: question.option_a
        },

        {
            key: "option_b",
            label: "B",
            text: question.option_b
        },

        {
            key: "option_c",
            label: "C",
            text: question.option_c
        },

        {
            key: "option_d",
            label: "D",
            text: question.option_d
        }

    ];


    /* =========================
       CREATE OPTIONS
    ========================= */

    options.forEach(
        function (option) {

            const optionLabel =
                document.createElement(
                    "label"
                );


            optionLabel.className =
                "option";


            optionLabel.innerHTML = `

                <input
                    type="radio"
                    name="technicalAnswer"
                    value="${option.key}"
                >

                <span class="option-label">
                    ${option.label}
                </span>

                <span class="option-text">
                    ${option.text}
                </span>

            `;


            optionsContainer.appendChild(
                optionLabel
            );

        }
    );


    /* =========================================
       RESTORE SELECTED ANSWER
       ========================================= */

    const selectedAnswer =
        answers[question.id];


    if (selectedAnswer) {

        const selected =
            document.querySelector(
                'input[name="technicalAnswer"][value="' +
                selectedAnswer +
                '"]'
            );


        if (selected) {

            selected.checked = true;

        }

    }


    /* =========================================
       PREVIOUS BUTTON
       ========================================= */

    const prevBtn =
        document.getElementById(
            "prevBtn"
        );


    if (prevBtn) {

        if (currentIndex === 0) {

            prevBtn.style.display =
                "none";

        }

        else {

            prevBtn.style.display =
                "inline-block";

        }

    }


    /* =========================================
       NEXT / SUBMIT BUTTON
       ========================================= */

    const nextBtn =
        document.getElementById(
            "nextBtn"
        );


    const submitBtn =
        document.getElementById(
            "submitBtn"
        );


    if (
        currentIndex ===
        questions.length - 1
    ) {

        if (nextBtn) {

            nextBtn.style.display =
                "none";

        }


        if (submitBtn) {

            submitBtn.style.display =
                "inline-block";

        }

    }

    else {

        if (nextBtn) {

            nextBtn.style.display =
                "inline-block";

        }


        if (submitBtn) {

            submitBtn.style.display =
                "none";

        }

    }

}


/* =========================================
   SAVE CURRENT ANSWER
   ========================================= */

function saveCurrentAnswer() {

    if (questions.length === 0) {

        return;

    }


    const question =
        questions[currentIndex];


    const selected =
        document.querySelector(
            'input[name="technicalAnswer"]:checked'
        );


    if (selected) {

        answers[question.id] =
            selected.value;

    }

    else {

        answers[question.id] =
            "";

    }

}


/* =========================================
   NEXT QUESTION
   ========================================= */

function nextQuestion() {

    saveCurrentAnswer();


    if (
        currentIndex <
        questions.length - 1
    ) {

        currentIndex++;

        renderQuestion();

    }

}


/* =========================================
   PREVIOUS QUESTION
   ========================================= */

function previousQuestion() {

    saveCurrentAnswer();


    if (currentIndex > 0) {

        currentIndex--;

        renderQuestion();

    }

}


/* =========================================
   TIMER
   ========================================= */

function startTimer() {

    updateTimer();


    timerInterval =
        setInterval(
            function () {

                if (interviewFinished) {

                    return;

                }


                timeLeft--;


                updateTimer();


                /* =========================
                   TIME FINISHED
                ========================= */

                if (timeLeft <= 0) {

                    clearInterval(
                        timerInterval
                    );


                    alert(
                        "Time is over. Your Technical Interview will be submitted."
                    );


                    submitInterview();

                }

            },
            1000
        );

}


/* =========================================
   UPDATE TIMER
   ========================================= */

function updateTimer() {

    const minutes =
        Math.floor(
            timeLeft / 60
        );


    const seconds =
        timeLeft % 60;


    const timer =
        document.getElementById(
            "timer"
        );


    if (timer) {

        timer.textContent =
            "Time Left: " +
            String(
                minutes
            ).padStart(2, "0") +
            ":" +
            String(
                seconds
            ).padStart(2, "0");

    }

}


/* =========================================
   SUBMIT INTERVIEW
   ========================================= */

function submitInterview() {

    if (interviewFinished) {

        return;

    }


    /* =========================
       SAVE CURRENT ANSWER
    ========================= */

    saveCurrentAnswer();


    /* =========================
       STOP TIMER
    ========================= */

    clearInterval(
        timerInterval
    );


    /* =========================
       COUNT ANSWERS
       Used only for validation
    ========================= */

    const answeredCount =
        Object.values(answers)
            .filter(
                function (answer) {

                    return answer !== "";

                }
            )
            .length;


    /* =========================
       CONFIRM IF NOTHING ANSWERED
    ========================= */

    if (answeredCount === 0) {

        const continueSubmit =
            confirm(
                "You have not answered any question. Do you want to submit?"
            );


        if (!continueSubmit) {

            startTimer();

            return;

        }

    }


    /* =========================
       SEND ANSWERS TO BACKEND
    ========================= */

    fetch(
        "../backend/technical.php?action=submit",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                answers: answers

            })

        }
    )


        /* =========================================
           SERVER RESPONSE
           ========================================= */

        .then(function (response) {

            if (!response.ok) {

                throw new Error(
                    "Submission failed."
                );

            }


            return response.json();

        })


        /* =========================================
           PROCESS RESULT
           ========================================= */

        .then(function (data) {

            /* =========================
               CHECK SUCCESS
            ========================= */

            if (!data.success) {

                alert(
                    data.message ||
                    "Unable to submit the interview."
                );


                startTimer();

                return;

            }


            /* =========================
               INTERVIEW FINISHED
            ========================= */

            interviewFinished = true;


            clearInterval(
                timerInterval
            );


            /* =========================
               SCORE
            ========================= */

            const score =
                Number(
                    data.score || 0
                );


            /* =========================
               CORRECT ANSWERS
            ========================= */

            const correctAnswers =
                Number(
                    data.correct_answers || 0
                );


            /* =========================
               TOTAL QUESTIONS
            ========================= */

            const totalQuestions =
                Number(
                    data.total_questions ||
                    questions.length
                );


            /* =========================================
               CREATE RESULT OBJECT
            ========================================= */

            const technicalResult = {

                score:
                    score,

                correct_answers:
                    correctAnswers,

                total_questions:
                    totalQuestions

            };


            /* =========================================
               SAVE RESULT IN LOCAL STORAGE
            ========================================= */

            localStorage.setItem(

                "technicalResult",

                JSON.stringify(
                    technicalResult
                )

            );


            /* =========================================
               MARK TECHNICAL INTERVIEW COMPLETED
            ========================================= */

            localStorage.setItem(

                "technicalCompleted",

                "true"

            );


            /* =========================================
               GO TO RESULT PAGE
            ========================================= */

            window.location.href =
                "technical-result.html";

        })


        /* =========================================
           ERROR HANDLING
           ========================================= */

        .catch(function (error) {

            console.error(
                error
            );


            alert(
                "Unable to submit the interview. Please try again."
            );


            startTimer();

        });

}


/* =========================================
   ERROR MESSAGE
   ========================================= */

function showError(message) {

    const questionNumber =
        document.getElementById(
            "questionNumber"
        );


    if (questionNumber) {

        questionNumber.textContent =
            "ERROR";

    }


    const questionText =
        document.getElementById(
            "questionText"
        );


    if (questionText) {

        questionText.textContent =
            message;

    }


    const optionsContainer =
        document.getElementById(
            "optionsContainer"
        );


    if (optionsContainer) {

        optionsContainer.innerHTML =
            "";

    }


    /* =========================
       HIDE PREVIOUS
    ========================= */

    const prevBtn =
        document.getElementById(
            "prevBtn"
        );


    if (prevBtn) {

        prevBtn.style.display =
            "none";

    }


    /* =========================
       HIDE NEXT
    ========================= */

    const nextBtn =
        document.getElementById(
            "nextBtn"
        );


    if (nextBtn) {

        nextBtn.style.display =
            "none";

    }


    /* =========================
       HIDE SUBMIT
    ========================= */

    const submitBtn =
        document.getElementById(
            "submitBtn"
        );


    if (submitBtn) {

        submitBtn.style.display =
            "none";

    }

}


/* =========================================
   GO TO DASHBOARD
   ========================================= */

function goDashboard() {

    window.location.href =
        "dashboard.html";

}