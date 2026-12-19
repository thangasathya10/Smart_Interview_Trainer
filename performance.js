/* =========================================================
   SMART INTERVIEW TRAINER
   OVERALL PERFORMANCE
   ========================================================= */


/* =========================================================
   PAGE LOAD
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadPerformance();

    }
);



/* =========================================================
   LOAD PERFORMANCE DATA
========================================================= */

async function loadPerformance() {

    try {

        const response = await fetch(
            "../backend/performance.php",
            {
                method: "GET",
                credentials: "include"
            }
        );


        if (!response.ok) {

            throw new Error(
                "Server error: " + response.status
            );

        }


        const data =
            await response.json();


        console.log(
            "Performance data:",
            data
        );


        if (!data.success) {

            showNoPerformance(
                data.message
            );

            return;
        }


        updatePerformance(
            data.performance
        );

    }
    catch (error) {

        console.error(
            "Performance error:",
            error
        );


        document.getElementById(
            "headerMessage"
        ).textContent =
            "Unable to load performance.";


        document.getElementById(
            "overallMessage"
        ).textContent =
            "Please try again.";

    }

}



/* =========================================================
   UPDATE PERFORMANCE
========================================================= */

function updatePerformance(data) {


    /* =====================================================
       APTITUDE
    ====================================================== */

    const aptitude =
        Number(data.aptitude_score) || 0;


    document.getElementById(
        "aptitudeScore"
    ).textContent =
        formatScore(aptitude);


    document.getElementById(
        "aptitudeDetailScore"
    ).textContent =
        formatScore(aptitude);


    document.getElementById(
        "aptitudeBar"
    ).style.width =
        clamp(aptitude) + "%";


    if (aptitude > 0) {

        setCompleted(
            "aptitudeBadge"
        );


        document.getElementById(
            "aptitudeSummary"
        ).textContent =
            "Performance recorded";


        document.getElementById(
            "aptitudeDetailText"
        ).textContent =
            "Score recorded";


        document.getElementById(
            "aptitudeDescription"
        ).textContent =
            "Your aptitude performance has been recorded successfully.";


        completeTracker(
            "aptitudeCheck",
            "aptitudeTrackerStatus"
        );

    }
    else {

        document.getElementById(
            "aptitudeSummary"
        ).textContent =
            "Score not available";

    }



    /* =====================================================
       TECHNICAL
    ====================================================== */

    const technical =
        Number(data.technical_score) || 0;


    document.getElementById(
        "technicalScore"
    ).textContent =
        formatScore(technical);


    document.getElementById(
        "technicalDetailScore"
    ).textContent =
        formatScore(technical);


    document.getElementById(
        "technicalBar"
    ).style.width =
        clamp(technical) + "%";


    if (technical > 0) {

        setCompleted(
            "technicalBadge"
        );


        document.getElementById(
            "technicalSummary"
        ).textContent =
            "Performance recorded";


        document.getElementById(
            "technicalDetailText"
        ).textContent =
            "Score recorded";


        document.getElementById(
            "technicalDescription"
        ).textContent =
            "Your technical interview performance has been recorded successfully.";


        completeTracker(
            "technicalCheck",
            "technicalTrackerStatus"
        );

    }
    else {

        document.getElementById(
            "technicalSummary"
        ).textContent =
            "Score not available";

    }



    /* =====================================================
       HR
    ====================================================== */

    const hrStatus =
        data.hr_score !== null
            ? "Completed"
            : "Pending";


    document.getElementById(
        "hrStatus"
    ).textContent =
        hrStatus;


    document.getElementById(
        "hrDetailStatus"
    ).textContent =
        hrStatus;


    if (hrStatus === "Completed") {

        document.getElementById(
            "hrDetailText"
        ).textContent =
            "Interview completed";


        document.getElementById(
            "hrDescription"
        ).textContent =
            "You have successfully completed the HR interview section.";


        document.getElementById(
            "hrBar"
        ).style.width =
            "100%";


        setCompleted(
            "hrBadge"
        );


        completeTracker(
            "hrCheck",
            "hrTrackerStatus"
        );

    }



    /* =====================================================
       SELF INTRODUCTION
    ====================================================== */

    const introStatus =
        data.hr_score !== null
            ? "Completed"
            : "Pending";


    document.getElementById(
        "introStatus"
    ).textContent =
        introStatus;


    document.getElementById(
        "introDetailStatus"
    ).textContent =
        introStatus;


    if (introStatus === "Completed") {

        document.getElementById(
            "introDetailText"
        ).textContent =
            "Voice input";


        document.getElementById(
            "introDescription"
        ).textContent =
            "Your self introduction has been saved successfully.";


        document.getElementById(
            "introBar"
        ).style.width =
            "100%";


        setCompleted(
            "introBadge"
        );


        completeTracker(
            "introCheck",
            "introTrackerStatus"
        );

    }



    /* =====================================================
       OVERALL PROGRESS
    ====================================================== */

    const aptitudeCompleted =
        aptitude > 0;


    const technicalCompleted =
        technical > 0;


    const hrCompleted =
        hrStatus === "Completed";


    const introCompleted =
        introStatus === "Completed";


    let completedModules = 0;


    if (aptitudeCompleted) {
        completedModules++;
    }


    if (technicalCompleted) {
        completedModules++;
    }


    if (hrCompleted) {
        completedModules++;
    }


    if (introCompleted) {
        completedModules++;
    }


    const progress =
        Math.round(
            (completedModules / 4) * 100
        );


    document.getElementById(
        "overallPercentage"
    ).textContent =
        progress + "%";


    updateCircle(
        progress
    );



    /* =====================================================
       PAGE MESSAGE
    ====================================================== */

    if (progress === 100) {

        document.getElementById(
            "headerMessage"
        ).textContent =
            "You've completed all the modules.";


        document.getElementById(
            "overallMessage"
        ).textContent =
            "You have completed all modules. Keep up the great work!";

    }
    else {

        document.getElementById(
            "headerMessage"
        ).textContent =
            `${completedModules} of 4 modules completed.`;


        document.getElementById(
            "overallMessage"
        ).textContent =
            "Continue practicing to complete your interview training.";

    }



    /* =====================================================
       STRENGTHS
    ====================================================== */

    updateStrengths(
        data.strengths
    );



    /* =====================================================
       AREAS TO IMPROVE
    ====================================================== */

    updateImprovements(
        data.weaknesses,
        data.suggestions
    );

}



/* =========================================================
   UPDATE CIRCLE
========================================================= */

function updateCircle(progress) {

    const circle =
        document.getElementById(
            "progressCircle"
        );


    const degree =
        progress * 3.6;


    circle.style.background =
        `conic-gradient(
            #2e82ef 0deg ${degree}deg,
            #dce6f2 ${degree}deg 360deg
        )`;

}



/* =========================================================
   SET COMPLETED
========================================================= */

function setCompleted(id) {

    const element =
        document.getElementById(id);


    if (!element) {
        return;
    }


    element.textContent =
        "Completed";

}



/* =========================================================
   TRACKER
========================================================= */

function completeTracker(
    circleId,
    statusId
) {

    const circle =
        document.getElementById(
            circleId
        );


    const status =
        document.getElementById(
            statusId
        );


    if (circle) {

        circle.classList.add(
            "completed"
        );

    }


    if (status) {

        status.textContent =
            "Completed";

    }

}



/* =========================================================
   STRENGTHS
========================================================= */

function updateStrengths(text) {

    const element =
        document.getElementById(
            "strengthsList"
        );


    if (!element) {
        return;
    }


    if (!text || text.trim() === "") {

        element.innerHTML = `
            <p>
                ✓ Interview practice completed
            </p>

            <p>
                ✓ Continued aptitude preparation
            </p>

            <p>
                ✓ Technical interview practice completed
            </p>

            <p>
                ✓ HR interview completed
            </p>
        `;

        return;
    }


    element.innerHTML = `
        <p>
            ✓ ${escapeHTML(text)}
        </p>
    `;

}



/* =========================================================
   IMPROVEMENTS
========================================================= */

function updateImprovements(
    weaknesses,
    suggestions
) {

    const element =
        document.getElementById(
            "improvementList"
        );


    if (!element) {
        return;
    }


    let html = "";


    if (
        weaknesses &&
        weaknesses.trim() !== ""
    ) {

        html += `
            <p>
                ✓ ${escapeHTML(weaknesses)}
            </p>
        `;

    }


    if (
        suggestions &&
        suggestions.trim() !== ""
    ) {

        html += `
            <p>
                ✓ ${escapeHTML(suggestions)}
            </p>
        `;

    }


    if (html === "") {

        html = `
            <p>
                ✓ Continue practicing technical concepts
            </p>

            <p>
                ✓ Practice more aptitude questions
            </p>

            <p>
                ✓ Improve interview communication
            </p>
        `;

    }


    element.innerHTML =
        html;

}



/* =========================================================
   NO PERFORMANCE
========================================================= */

function showNoPerformance(message) {

    document.getElementById(
        "headerMessage"
    ).textContent =
        "Performance not available.";


    document.getElementById(
        "overallMessage"
    ).textContent =
        message || "No performance report found.";

}



/* =========================================================
   FORMAT SCORE
========================================================= */

function formatScore(score) {

    return Number(score).toFixed(0) + "%";

}



/* =========================================================
   LIMIT VALUE
========================================================= */

function clamp(value) {

    return Math.max(
        0,
        Math.min(
            100,
            Number(value) || 0
        )
    );

}



/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}



/* =========================================================
   NAVIGATION
========================================================= */

function openAptitude() {

    window.location.href =
        "aptitude-review.html";

}


function openTechnical() {

    window.location.href =
        "technical-review.html";

}


function openHR() {

    window.location.href =
        "interview.html";

}


function goDashboard() {

    window.location.href =
        "dashboard.html";

}