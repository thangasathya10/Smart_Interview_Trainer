/* ======================================================
   APTITUDE TEST
   ====================================================== */

const questionContainer =
    document.getElementById(
        "questionContainer"
    );

if (questionContainer) {
    initAptitudeTest();
}


/* ==========================================================
   APTITUDE TEST LOGIC
   ========================================================== */

function initAptitudeTest() {

    /*
     * Clear previous aptitude results
     * when starting a new assessment.
     */
    localStorage.removeItem(
        "aptitudeSectionResults"
    );


    let questions = [];

    let currentIndex = 0;

    let selectedAnswers = {};

    let currentCategory =
        "quantitative";


    /* ======================================================
       ONE TOTAL TIMER
       ====================================================== */

    let timeLeft = 60 * 60;

    let timerInterval = null;

    let testFinished = false;


    const timerElement =
        document.getElementById(
            "timer"
        );

    const questionText =
        document.getElementById(
            "questionText"
        );

    const optionsContainer =
        document.getElementById(
            "optionsContainer"
        );

    const questionCounter =
        document.getElementById(
            "questionCounter"
        );

    const questionNumber =
        document.getElementById(
            "questionNumber"
        );

    const prevBtn =
        document.getElementById(
            "prevBtn"
        );

    const nextBtn =
        document.getElementById(
            "nextBtn"
        );

    const submitBtn =
        document.getElementById(
            "submitBtn"
        );

    const tabs =
        document.querySelectorAll(
            ".tab[data-category]"
        );


    /* ======================================================
       UPDATE TIMER DISPLAY
       ====================================================== */

    function updateTimer() {

        if (!timerElement) {
            return;
        }

        const minutes =
            Math.floor(
                timeLeft / 60
            );

        const seconds =
            timeLeft % 60;

        timerElement.textContent =
            `Time Left: ${minutes}:${seconds
                .toString()
                .padStart(2, "0")}`;
    }


    /* ======================================================
       START / CONTINUE TIMER
       ====================================================== */

    function startTimer() {

        /*
         * Stop any previous timer first.
         * This prevents multiple timers
         * running at the same time.
         */

        clearInterval(
            timerInterval
        );

        updateTimer();


        /*
         * If time is already finished,
         * don't start another timer.
         */

        if (timeLeft <= 0) {
            return;
        }


        timerInterval =
            setInterval(() => {

                if (testFinished) {

                    clearInterval(
                        timerInterval
                    );

                    return;
                }


                timeLeft--;

                updateTimer();


                if (timeLeft <= 0) {

                    clearInterval(
                        timerInterval
                    );

                    timeLeft = 0;

                    updateTimer();


                    alert(
                        "⏰ Time is up!\n\n" +
                        "Your aptitude assessment will be submitted automatically."
                    );


                    submitTest(true);
                }

            }, 1000);
    }


    /* ======================================================
       LOAD QUESTIONS
       ====================================================== */

    async function fetchQuestions(category) {

        try {

            const res =
                await fetch(
                    `../backend/aptitude.php?action=get_questions&category=${category}`
                );


            const data =
                await res.json();


            if (!data.success) {

                questionText.textContent =
                    data.message ||
                    "Unable to load questions.";

                return false;
            }


            questions =
                data.questions || [];


            currentIndex = 0;

            selectedAnswers = {};


            renderQuestion();


            return true;

        } catch (err) {

            console.error(
                "Question loading error:",
                err
            );


            questionText.textContent =
                "Unable to load questions. Please check your connection.";


            return false;
        }
    }


    /* ======================================================
       DISPLAY QUESTION
       ====================================================== */

    function renderQuestion() {

        if (!questions.length) {

            questionText.textContent =
                "No questions available for this category.";

            optionsContainer.innerHTML = "";

            return;
        }


        const q =
            questions[currentIndex];


        questionText.textContent =
            q.question_text;


        const questionNo =
            "QUESTION " +
            String(
                currentIndex + 1
            ).padStart(
                2,
                "0"
            );


        if (questionNumber) {

            questionNumber.textContent =
                questionNo;
        }


        if (questionCounter) {

            questionCounter.textContent =
                `Question ${currentIndex + 1} of ${questions.length}`;
        }


        optionsContainer.innerHTML =
            "";


        const optionKeys = [

            "option_a",
            "option_b",
            "option_c",
            "option_d"

        ];


        const optionLabels = [

            "A",
            "B",
            "C",
            "D"

        ];


        optionKeys.forEach(
            (key, index) => {

                const btn =
                    document.createElement(
                        "button"
                    );


                btn.className =
                    "option-btn";


                btn.textContent =
                    `${optionLabels[index]}. ${q[key]}`;


                btn.dataset.option =
                    key;


                /*
                 * Show selected answer.
                 */

                if (
                    selectedAnswers[q.id] ===
                    key
                ) {

                    btn.classList.add(
                        "selected"
                    );
                }


                btn.addEventListener(
                    "click",
                    () => {

                        selectedAnswers[q.id] =
                            key;


                        renderQuestion();

                    }
                );


                optionsContainer.appendChild(
                    btn
                );

            }
        );


        /* ==================================================
           PREVIOUS BUTTON
           ================================================== */

        prevBtn.style.visibility =
            currentIndex === 0
                ? "hidden"
                : "visible";


        /* ==================================================
           LAST QUESTION
           ================================================== */

        const isLast =
            currentIndex ===
            questions.length - 1;


        if (isLast) {

            nextBtn.style.display =
                "none";

            submitBtn.style.display =
                "inline-flex";

        } else {

            nextBtn.style.display =
                "inline-flex";

            submitBtn.style.display =
                "none";
        }

    }


    /* ======================================================
       CATEGORY TABS
       ====================================================== */

    tabs.forEach(
        (tab) => {

            tab.addEventListener(
                "click",
                () => {

                    /*
                     * Categories cannot be skipped.
                     *
                     * Order:
                     * Quantitative
                     * Logical
                     * Verbal
                     */

                    const requestedCategory =
                        tab.dataset.category;


                    if (
                        requestedCategory !==
                        currentCategory
                    ) {

                        alert(
                            "Please complete the current category first."
                        );


                        return;
                    }

                }
            );

        }
    );


    /* ======================================================
       PREVIOUS BUTTON
       ====================================================== */

    prevBtn.addEventListener(
        "click",
        () => {

            if (
                currentIndex > 0
            ) {

                currentIndex--;

                renderQuestion();
            }

        }
    );


    /* ======================================================
       NEXT BUTTON
       ====================================================== */

    nextBtn.addEventListener(
        "click",
        () => {

            if (
                currentIndex <
                questions.length - 1
            ) {

                currentIndex++;

                renderQuestion();
            }

        }
    );


    /* ======================================================
       SUBMIT TEST
       ====================================================== */

    async function submitTest(
        autoSubmit = false
    ) {

        if (testFinished) {
            return;
        }


        /*
         * Stop timer temporarily
         * while submitting.
         *
         * IMPORTANT:
         * timeLeft is NOT reset.
         */

        clearInterval(
            timerInterval
        );


        /* ==================================================
           MANUAL SUBMISSION
           ================================================== */

        if (
            Object.keys(
                selectedAnswers
            ).length === 0 &&
            !autoSubmit
        ) {

            alert(
                "Please answer at least one question before submitting."
            );


            /*
             * Continue the same timer.
             */

            startTimer();

            return;
        }


        try {

            const res =
                await fetch(
                    "../backend/aptitude.php?action=submit",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            category:
                                currentCategory,

                            answers:
                                selectedAnswers

                        })
                    }
                );


            const data =
                await res.json();


            if (!data.success) {

                alert(
                    data.message ||
                    "Test submission failed."
                );


                /*
                 * Continue timer.
                 */

                startTimer();

                return;
            }


            /* =================================================
               CALCULATE SECTION PERCENTAGE
               ================================================= */

            const percentage =
                data.total > 0
                    ? Math.round(
                        (
                            data.score /
                            data.total
                        ) * 100
                    )
                    : 0;


            /* =================================================
               SAVE SECTION RESULT
               ================================================= */

            let aptitudeResults =
                JSON.parse(
                    localStorage.getItem(
                        "aptitudeSectionResults"
                    )
                ) || {};


            aptitudeResults[currentCategory] = {

                score:
                    Number(
                        data.score || 0
                    ),

                total:
                    Number(
                        data.total || 0
                    ),

                percentage:
                    percentage

            };


            localStorage.setItem(
                "aptitudeSectionResults",
                JSON.stringify(
                    aptitudeResults
                )
            );


            /* =================================================
               CATEGORY NAME AND ICON
               ================================================= */

            let categoryName = "";

            let icon = "";


            if (
                currentCategory ===
                "quantitative"
            ) {

                categoryName =
                    "Quantitative";

                icon =
                    "🎯";

            } else if (
                currentCategory ===
                "logical"
            ) {

                categoryName =
                    "Logical Reasoning";

                icon =
                    "🧠";

            } else if (
                currentCategory ===
                "verbal"
            ) {

                categoryName =
                    "Verbal Ability";

                icon =
                    "📚";
            }


            /* =================================================
               SHOW SECTION RESULT
               ================================================= */

            alert(
                `${icon} ${categoryName} Test Completed!\n\n` +
                `Your Score: ${data.score}/${data.total}\n` +
                `Percentage: ${percentage}%`
            );


            /* =================================================
               QUANTITATIVE → LOGICAL
               ================================================= */

            if (
                currentCategory ===
                "quantitative"
            ) {

                currentCategory =
                    "logical";


                currentIndex = 0;


                selectedAnswers =
                    {};


                setActiveTab(
                    "logical"
                );


                /*
                 * Load Logical questions.
                 */

                const loaded =
                    await fetchQuestions(
                        "logical"
                    );


                if (loaded) {

                    /*
                     * Continue the SAME timer.
                     */

                    startTimer();
                }

            }


            /* =================================================
               LOGICAL → VERBAL
               ================================================= */

            else if (
                currentCategory ===
                "logical"
            ) {

                currentCategory =
                    "verbal";


                currentIndex = 0;


                selectedAnswers =
                    {};


                setActiveTab(
                    "verbal"
                );


                /*
                 * Load Verbal questions.
                 */

                const loaded =
                    await fetchQuestions(
                        "verbal"
                    );


                if (loaded) {

                    /*
                     * Continue the SAME timer.
                     */

                    startTimer();
                }

            }


            /* =================================================
               VERBAL → APTITUDE RESULT
               ================================================= */

            else if (
                currentCategory ===
                "verbal"
            ) {

                testFinished =
                    true;


                /*
                 * Mark aptitude assessment
                 * as completed.
                 */

                localStorage.setItem(
                    "aptitudeAssessmentCompleted",
                    "true"
                );


                clearInterval(
                    timerInterval
                );


                alert(
                    "🎉 Aptitude Assessment Completed!\n\n" +
                    "You have completed all three sections."
                );


                /*
                 * Go to aptitude result page.
                 */

                window.location.href =
                    "aptitude-result.html";
            }


        } catch (err) {

            console.error(
                "Submission error:",
                err
            );


            alert(
                "Could not submit the test. Please try again."
            );


            /*
             * Continue SAME timer.
             */

            startTimer();
        }

    }


    /* ======================================================
       SET ACTIVE CATEGORY TAB
       ====================================================== */

    function setActiveTab(
        category
    ) {

        tabs.forEach(
            (tab) => {

                tab.classList.remove(
                    "active"
                );


                if (
                    tab.dataset.category ===
                    category
                ) {

                    tab.classList.add(
                        "active"
                    );
                }

            }
        );
    }


    /* ======================================================
       SUBMIT BUTTON
       ====================================================== */

    submitBtn.addEventListener(
        "click",
        () => {

            submitTest(false);

        }
    );


    /* ======================================================
       INITIAL LOAD
       ====================================================== */

    fetchQuestions(
        currentCategory
    );


    /*
     * Start the ONE total
     * 60-minute timer.
     */

    startTimer();

}