/* =========================================================
   SMART INTERVIEW TRAINER
   HR INTERVIEW JAVASCRIPT
   ========================================================= */


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let recognition = null;

let speechSupported = false;

let isListening = false;

let speechMode = "";

let currentSpeechFinal = "";

let speechBaseText = "";

let questions = [];

let currentIndex = 0;

let answers = {};

let answerModes = {};

let timeLeft = 20 * 60;

let timerInterval = null;

let interviewFinished = false;


/* =========================================================
   PAGE LOAD
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        setupSpeechRecognition();

    }
);


/* =========================================================
   SPEECH RECOGNITION SETUP
========================================================= */

function setupSpeechRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;


    /* =====================================================
       CHECK BROWSER SUPPORT
    ===================================================== */

    if (!SpeechRecognition) {

        speechSupported = false;


        const speechStatus =
            document.getElementById(
                "speechStatus"
            );


        const hrSpeechStatus =
            document.getElementById(
                "hrSpeechStatus"
            );


        if (speechStatus) {

            speechStatus.textContent =
                "Voice recognition is not supported in this browser. Please use Google Chrome.";

        }


        if (hrSpeechStatus) {

            hrSpeechStatus.textContent =
                "Voice recognition is not supported in this browser. Please use Google Chrome.";

        }


        const introStart =
            document.getElementById(
                "startIntroSpeechBtn"
            );


        const hrStart =
            document.getElementById(
                "startHrSpeechBtn"
            );


        if (introStart) {

            introStart.disabled = true;

        }


        if (hrStart) {

            hrStart.disabled = true;

        }


        return;
    }


    speechSupported = true;


    /* =====================================================
       CREATE RECOGNITION OBJECT
    ===================================================== */

    recognition =
        new SpeechRecognition();


    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-IN";


    /* =====================================================
       RECOGNITION START
    ===================================================== */

    recognition.onstart =
        function () {

            isListening = true;


            /* -----------------------------------------
               INTRODUCTION
            ----------------------------------------- */

            if (speechMode === "intro") {

                const status =
                    document.getElementById(
                        "speechStatus"
                    );


                if (status) {

                    status.textContent =
                        "Listening... Speak your self introduction.";

                }

            }


            /* -----------------------------------------
               HR ANSWER
            ----------------------------------------- */

            if (speechMode === "hr") {

                const status =
                    document.getElementById(
                        "hrSpeechStatus"
                    );


                if (status) {

                    status.textContent =
                        "Listening... Speak your answer.";

                }

            }


            updateSpeechButtons();

        };


    /* =====================================================
       SPEECH RESULT
    ===================================================== */

    recognition.onresult =
        function (event) {

            let finalText = "";

            let interimText = "";


            /* -----------------------------------------
               READ SPEECH RESULTS
            ----------------------------------------- */

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {

                const result =
                    event.results[i];


                const transcript =
                    result[0]
                        .transcript;


                if (result.isFinal) {

                    finalText +=
                        transcript + " ";

                } else {

                    interimText +=
                        transcript;

                }

            }


            /* -----------------------------------------
               SAVE FINAL TEXT
            ----------------------------------------- */

            if (finalText !== "") {

                currentSpeechFinal +=
                    finalText;

            }


            /* =================================================
               SELF INTRODUCTION SPEECH
            ================================================= */

            if (speechMode === "intro") {

                const textarea =
                    document.getElementById(
                        "introAnswer"
                    );


                if (!textarea) {

                    return;
                }


                const combinedText =
                    (
                        speechBaseText +
                        " " +
                        currentSpeechFinal
                    ).trim();


                textarea.value =
                    combinedText;


                const status =
                    document.getElementById(
                        "speechStatus"
                    );


                if (
                    status &&
                    interimText !== ""
                ) {

                    status.textContent =
                        "Listening: " +
                        interimText;

                }

            }


            /* =================================================
               HR QUESTION SPEECH
            ================================================= */

            if (speechMode === "hr") {

                const textarea =
                    document.getElementById(
                        "answer"
                    );


                if (!textarea) {

                    return;
                }


                const combinedText =
                    (
                        speechBaseText +
                        " " +
                        currentSpeechFinal
                    ).trim();


                textarea.value =
                    combinedText;


                const status =
                    document.getElementById(
                        "hrSpeechStatus"
                    );


                if (
                    status &&
                    interimText !== ""
                ) {

                    status.textContent =
                        "Listening: " +
                        interimText;

                }

            }

        };


    /* =====================================================
       SPEECH ERROR
    ===================================================== */

    recognition.onerror =
        function (event) {

            console.error(
                "Speech recognition error:",
                event.error
            );


            isListening = false;


            let message =
                "Voice recognition error.";


            if (
                event.error ===
                "not-allowed"
            ) {

                message =
                    "Microphone permission was denied. Please allow microphone access.";

            }


            else if (
                event.error ===
                "no-speech"
            ) {

                message =
                    "No speech was detected. Please speak clearly and try again.";

            }


            else if (
                event.error ===
                "audio-capture"
            ) {

                message =
                    "No microphone was found. Please check your microphone.";

            }


            else if (
                event.error ===
                "network"
            ) {

                message =
                    "Network error occurred during voice recognition.";

            }


            /* -----------------------------------------
               INTRODUCTION ERROR
            ----------------------------------------- */

            if (speechMode === "intro") {

                const status =
                    document.getElementById(
                        "speechStatus"
                    );


                if (status) {

                    status.textContent =
                        message;

                }

            }


            /* -----------------------------------------
               HR ERROR
            ----------------------------------------- */

            if (speechMode === "hr") {

                const status =
                    document.getElementById(
                        "hrSpeechStatus"
                    );


                if (status) {

                    status.textContent =
                        message;

                }

            }


            updateSpeechButtons();

        };


    /* =====================================================
       RECOGNITION END
    ===================================================== */

    recognition.onend =
        function () {

            isListening = false;


            updateSpeechButtons();


            if (speechMode === "intro") {

                const status =
                    document.getElementById(
                        "speechStatus"
                    );


                if (status) {

                    status.textContent =
                        "Voice recognition stopped.";

                }

            }


            if (speechMode === "hr") {

                const status =
                    document.getElementById(
                        "hrSpeechStatus"
                    );


                if (status) {

                    status.textContent =
                        "Voice recognition stopped.";

                }

            }

        };

}


/* =========================================================
   UPDATE SPEECH BUTTONS
========================================================= */

function updateSpeechButtons() {

    const introStart =
        document.getElementById(
            "startIntroSpeechBtn"
        );


    const introStop =
        document.getElementById(
            "stopIntroSpeechBtn"
        );


    const hrStart =
        document.getElementById(
            "startHrSpeechBtn"
        );


    const hrStop =
        document.getElementById(
            "stopHrSpeechBtn"
        );


    /* -----------------------------------------
       INTRO BUTTONS
    ----------------------------------------- */

    if (introStart) {

        introStart.disabled =
            !speechSupported ||
            isListening;

    }


    if (introStop) {

        introStop.disabled =
            !isListening ||
            speechMode !== "intro";

    }


    /* -----------------------------------------
       HR BUTTONS
    ----------------------------------------- */

    if (hrStart) {

        hrStart.disabled =
            !speechSupported ||
            isListening ||
            questions.length === 0;

    }


    if (hrStop) {

        hrStop.disabled =
            !isListening ||
            speechMode !== "hr";

    }

}


/* =========================================================
   START SELF INTRODUCTION SPEECH
========================================================= */

function startIntroSpeech() {

    if (
        !speechSupported ||
        !recognition
    ) {

        alert(
            "Voice recognition is not supported. Please use Google Chrome."
        );

        return;
    }


    if (isListening) {

        return;
    }


    speechMode =
        "intro";


    const textarea =
        document.getElementById(
            "introAnswer"
        );


    speechBaseText =
        textarea
            ? textarea.value.trim()
            : "";


    currentSpeechFinal =
        "";


    try {

        recognition.start();

    } catch (error) {

        console.error(
            "Unable to start speech recognition:",
            error
        );

    }

}


/* =========================================================
   STOP SELF INTRODUCTION SPEECH
========================================================= */

function stopIntroSpeech() {

    if (
        recognition &&
        isListening &&
        speechMode === "intro"
    ) {

        recognition.stop();

    }

}


/* =========================================================
   START HR QUESTION SPEECH
========================================================= */

function startHrSpeech() {

    if (
        !speechSupported ||
        !recognition
    ) {

        alert(
            "Voice recognition is not supported. Please use Google Chrome."
        );

        return;
    }


    if (isListening) {

        return;
    }


    if (questions.length === 0) {

        return;
    }


    /* -----------------------------------------
       Save existing answer
    ----------------------------------------- */

    saveCurrentAnswer();


    speechMode =
        "hr";


    const textarea =
        document.getElementById(
            "answer"
        );


    speechBaseText =
        textarea
            ? textarea.value.trim()
            : "";


    currentSpeechFinal =
        "";


    /* -----------------------------------------
       Mark as voice
    ----------------------------------------- */

    const question =
        questions[currentIndex];


    if (question) {

        answerModes[question.id] =
            "voice";

    }


    try {

        recognition.start();

    } catch (error) {

        console.error(
            "Unable to start speech recognition:",
            error
        );

    }

}


/* =========================================================
   STOP HR QUESTION SPEECH
========================================================= */

function stopHrSpeech() {

    if (
        recognition &&
        isListening &&
        speechMode === "hr"
    ) {

        recognition.stop();

    }

}


/* =========================================================
   SUBMIT SELF INTRODUCTION
========================================================= */

function submitIntroduction() {

    const textarea =
        document.getElementById(
            "introAnswer"
        );


    const introduction =
        textarea
            ? textarea.value.trim()
            : "";


    if (introduction === "") {

        alert(
            "Please provide your self introduction."
        );

        return;
    }


    /* -----------------------------------------
       Stop voice
    ----------------------------------------- */

    if (
        recognition &&
        isListening
    ) {

        recognition.stop();

    }


    const button =
        document.getElementById(
            "continueIntroBtn"
        );


    if (button) {

        button.disabled = true;

        button.textContent =
            "Saving Introduction...";

    }


    /* -----------------------------------------
       Send introduction
    ----------------------------------------- */

    fetch(
        "../backend/interview.php?action=submit_intro",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                introduction:
                    introduction

            })

        }
    )


    .then(
        function (response) {

            if (!response.ok) {

                throw new Error(
                    "Server returned HTTP " +
                    response.status
                );

            }


            return response.json();

        }
    )


    .then(
        function (data) {

            if (!data.success) {

                alert(
                    data.message ||
                    "Unable to save self introduction."
                );


                if (button) {

                    button.disabled =
                        false;


                    button.textContent =
                        "Continue to HR Interview →";

                }


                return;
            }


            /* -------------------------------------
               Hide introduction
            ------------------------------------- */

            document.getElementById(
                "introSection"
            ).style.display =
                "none";


            /* -------------------------------------
               Show HR interview
            ------------------------------------- */

            document.getElementById(
                "interviewSection"
            ).style.display =
                "block";


            /* -------------------------------------
               Load HR questions
            ------------------------------------- */

            loadQuestions();


            /* -------------------------------------
               Start timer
            ------------------------------------- */

            startTimer();

        }
    )


    .catch(
        function (error) {

            console.error(
                "Introduction error:",
                error
            );


            alert(
                "Unable to connect to the server. Please check XAMPP Apache and MySQL."
            );


            if (button) {

                button.disabled =
                    false;


                button.textContent =
                    "Continue to HR Interview →";

            }

        }
    );

}


/* =========================================================
   LOAD HR QUESTIONS
========================================================= */

function loadQuestions() {

    fetch(
        "../backend/interview.php?action=get_questions"
    )


    .then(
        function (response) {

            if (!response.ok) {

                throw new Error(
                    "Server returned HTTP " +
                    response.status
                );

            }


            return response.json();

        }
    )


    .then(
        function (data) {

            if (!data.success) {

                showError(
                    data.message ||
                    "Unable to load HR questions."
                );


                clearInterval(
                    timerInterval
                );


                return;
            }


            questions =
                Array.isArray(
                    data.questions
                )
                    ? data.questions
                    : [];


            /* -------------------------------------
               No questions
            ------------------------------------- */

            if (questions.length === 0) {

                showError(
                    "No HR questions are available."
                );


                clearInterval(
                    timerInterval
                );


                return;
            }


            currentIndex =
                0;


            renderQuestion();


            updateSpeechButtons();

        }
    )


    .catch(
        function (error) {

            console.error(
                "Question loading error:",
                error
            );


            showError(
                "Unable to connect to the server. Please check XAMPP Apache and MySQL."
            );


            clearInterval(
                timerInterval
            );

        }
    );

}


/* =========================================================
   DISPLAY CURRENT QUESTION
========================================================= */

function renderQuestion() {

    if (questions.length === 0) {

        return;
    }


    /* -----------------------------------------
       Stop active speech
    ----------------------------------------- */

    if (
        recognition &&
        isListening
    ) {

        recognition.stop();

    }


    speechMode = "";

    currentSpeechFinal = "";

    speechBaseText = "";


    const question =
        questions[currentIndex];


    /* -----------------------------------------
       Question number
    ----------------------------------------- */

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


    /* -----------------------------------------
       Counter
    ----------------------------------------- */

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


    /* -----------------------------------------
       Question text
    ----------------------------------------- */

    const questionText =
        document.getElementById(
            "questionText"
        );


    if (questionText) {

        questionText.textContent =
            question.question_text;

    }


    /* -----------------------------------------
       Restore answer
    ----------------------------------------- */

    const answer =
        document.getElementById(
            "answer"
        );


    if (answer) {

        answer.value =
            answers[question.id] || "";

    }


    /* -----------------------------------------
       Reset speech status
    ----------------------------------------- */

    const speechStatus =
        document.getElementById(
            "hrSpeechStatus"
        );


    if (speechStatus) {

        speechStatus.textContent =
            "You can type or use your microphone.";

    }


    /* -----------------------------------------
       Previous button
    ----------------------------------------- */

    const prevBtn =
        document.getElementById(
            "prevBtn"
        );


    if (prevBtn) {

        if (currentIndex === 0) {

            prevBtn.style.display =
                "none";

        } else {

            prevBtn.style.display =
                "inline-block";

        }

    }


    /* -----------------------------------------
       Next / Submit
    ----------------------------------------- */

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

    } else {

        if (nextBtn) {

            nextBtn.style.display =
                "inline-block";

        }


        if (submitBtn) {

            submitBtn.style.display =
                "none";

        }

    }


    updateSpeechButtons();

}


/* =========================================================
   SAVE CURRENT ANSWER
========================================================= */

function saveCurrentAnswer() {

    if (questions.length === 0) {

        return;
    }


    const question =
        questions[currentIndex];


    const textarea =
        document.getElementById(
            "answer"
        );


    if (!textarea) {

        return;
    }


    const text =
        textarea.value.trim();


    answers[question.id] =
        text;


    /*
       Detect answer mode
    */

    if (text === "") {

        delete answerModes[
            question.id
        ];

    }
    else if (
        answerModes[question.id] !==
        "voice"
    ) {

        answerModes[question.id] =
            "typed";

    }

}


/* =========================================================
   NEXT QUESTION
========================================================= */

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


/* =========================================================
   PREVIOUS QUESTION
========================================================= */

function previousQuestion() {

    saveCurrentAnswer();


    if (currentIndex > 0) {

        currentIndex--;

        renderQuestion();

    }

}


/* =========================================================
   START TIMER
========================================================= */

function startTimer() {

    clearInterval(
        timerInterval
    );


    updateTimer();


    timerInterval =
        setInterval(
            function () {

                if (interviewFinished) {

                    return;
                }


                timeLeft--;


                updateTimer();


                if (timeLeft <= 0) {

                    clearInterval(
                        timerInterval
                    );


                    alert(
                        "Time is over. Your HR Interview will be submitted."
                    );


                    submitInterview();

                }

            },
            1000
        );

}


/* =========================================================
   UPDATE TIMER
========================================================= */

function updateTimer() {

    const timer =
        document.getElementById(
            "timer"
        );


    if (!timer) {

        return;
    }


    const minutes =
        Math.floor(
            timeLeft / 60
        );


    const seconds =
        timeLeft % 60;


    timer.textContent =
        "Time Left: " +
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

}


/* =========================================================
   SUBMIT HR INTERVIEW
========================================================= */

function submitInterview() {

    if (interviewFinished) {

        return;
    }


    /* -----------------------------------------
       Save current answer
    ----------------------------------------- */

    saveCurrentAnswer();


    /* -----------------------------------------
       Stop voice recognition
    ----------------------------------------- */

    if (
        recognition &&
        isListening
    ) {

        recognition.stop();

    }


    clearInterval(
        timerInterval
    );


    /* -----------------------------------------
       Check whether any answer exists
    ----------------------------------------- */

    const answeredCount =
        Object.values(answers)
            .filter(
                function (answer) {

                    return (
                        String(answer)
                            .trim() !== ""
                    );

                }
            )
            .length;


    /* -----------------------------------------
       Empty submission
    ----------------------------------------- */

    if (answeredCount === 0) {

        const confirmSubmit =
            confirm(
                "You have not answered any HR question. Do you want to submit?"
            );


        if (!confirmSubmit) {

            startTimer();

            return;
        }

    }


    /* =================================================
       SEND ANSWERS TO BACKEND
    ================================================= */

    fetch(
        "../backend/interview.php?action=submit",
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                answers:
                    answers,

                answer_modes:
                    answerModes

            })

        }
    )


    .then(
        function (response) {

            if (!response.ok) {

                throw new Error(
                    "Server returned HTTP " +
                    response.status
                );

            }


            return response.json();

        }
    )


    .then(
        function (data) {

            /* =====================================
               CHECK SUCCESS
            ===================================== */

            if (!data.success) {

                alert(
                    data.message ||
                    "Unable to submit the HR interview."
                );


                startTimer();

                return;
            }


            /* =====================================
               MARK INTERVIEW FINISHED
            ===================================== */

            interviewFinished =
                true;


            /* =====================================
               MARK HR TASK COMPLETED
            ===================================== */

            localStorage.setItem(
                "hrCompleted",
                "true"
            );


            /* =====================================
               OPEN NEW RESULT PAGE
            ===================================== */

            window.location.href =
                "hr-result.html";

        }
    )


    .catch(
        function (error) {

            console.error(
                "Submission error:",
                error
            );


            alert(
                "Unable to submit the HR interview. Please try again."
            );


            startTimer();

        }
    );

}


/* =========================================================
   SHOW ERROR
========================================================= */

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


    const answer =
        document.getElementById(
            "answer"
        );


    if (answer) {

        answer.style.display =
            "none";

    }


    const label =
        document.querySelector(
            ".answer-section label"
        );


    if (label) {

        label.style.display =
            "none";

    }


    const startVoice =
        document.getElementById(
            "startHrSpeechBtn"
        );


    if (startVoice) {

        startVoice.style.display =
            "none";

    }


    const stopVoice =
        document.getElementById(
            "stopHrSpeechBtn"
        );


    if (stopVoice) {

        stopVoice.style.display =
            "none";

    }


    const speechStatus =
        document.getElementById(
            "hrSpeechStatus"
        );


    if (speechStatus) {

        speechStatus.style.display =
            "none";

    }


    const prevBtn =
        document.getElementById(
            "prevBtn"
        );


    if (prevBtn) {

        prevBtn.style.display =
            "none";

    }


    const nextBtn =
        document.getElementById(
            "nextBtn"
        );


    if (nextBtn) {

        nextBtn.style.display =
            "none";

    }


    const submitBtn =
        document.getElementById(
            "submitBtn"
        );


    if (submitBtn) {

        submitBtn.style.display =
            "none";

    }

}


/* =========================================================
   GO TO DASHBOARD
========================================================= */

function goDashboard() {

    window.location.href =
        "performance.html";

}