const token = localStorage.getItem("skillconnect_token");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const dashboardContent = document.getElementById("dashboardContent");
const applicationsContainer = document.getElementById("applicationsContainer");
const emptyMessage = document.getElementById("emptyMessage");

async function loadFreelancerDashboard() {

    if (!token) {
        window.location.href = "/login.html";
        return;
    }

    try {

        const response = await fetch("/api/applications/my", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");
            window.location.href = "/login.html";
            return;
        }

        if (response.status === 403) {
            throw new Error("This dashboard is available only to freelancers.");
        }

        if (!response.ok) {
            throw new Error("Unable to load your applications.");
        }

        const applications = await response.json();

        updateStatistics(applications);
        displayApplications(applications);

        loadingMessage.style.display = "none";
        dashboardContent.style.display = "block";

    } catch (error) {

        loadingMessage.style.display = "none";
        errorMessage.textContent = error.message;
        errorMessage.style.display = "block";

    }
}

function updateStatistics(applications) {

    const pending = applications.filter(
        app => app.status === "PENDING"
    ).length;

    const accepted = applications.filter(
        app => app.status === "ACCEPTED"
    ).length;

    const rejected = applications.filter(
        app => app.status === "REJECTED"
    ).length;

    document.getElementById("totalApplications").textContent =
        applications.length;

    document.getElementById("pendingApplications").textContent =
        pending;

    document.getElementById("acceptedApplications").textContent =
        accepted;

    document.getElementById("rejectedApplications").textContent =
        rejected;
}

function displayApplications(applications) {

    applicationsContainer.innerHTML = "";

    if (applications.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    applications.sort(
        (a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)
    );

    applications.forEach(application => {

        const card = document.createElement("div");
        card.className = "application-item";

        const title = document.createElement("h5");
        title.className = "job-title";
        title.textContent = application.jobTitle;

        const date = document.createElement("p");
        date.className = "application-meta";

        date.textContent = application.appliedAt
            ? `Applied on ${new Date(application.appliedAt).toLocaleDateString("en-IN")}`
            : "Application date unavailable";

        const status = document.createElement("span");

        const statusClass = {
            PENDING: "status-pending",
            ACCEPTED: "status-accepted",
            REJECTED: "status-rejected"
        };

        status.className =
            `status-badge ${statusClass[application.status] || ""}`;

        status.textContent = application.status;

        const coverLetterTitle = document.createElement("p");
        coverLetterTitle.className = "fw-semibold mt-3 mb-2";
        coverLetterTitle.textContent = "Your Cover Letter";

        const coverLetter = document.createElement("div");
        coverLetter.className = "cover-letter";
        coverLetter.textContent = application.coverLetter;

        const jobLink = document.createElement("a");
        jobLink.className = "view-job-btn d-inline-block mt-3";
        jobLink.href =
            `/job-details.html?id=${encodeURIComponent(application.jobId)}`;

        jobLink.textContent = "View Job Details →";

        card.append(
            title,
            date,
            status,
            coverLetterTitle,
            coverLetter,
            jobLink
        );

        applicationsContainer.appendChild(card);
    });
}

loadFreelancerDashboard();