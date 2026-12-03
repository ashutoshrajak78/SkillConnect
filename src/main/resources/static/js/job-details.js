const params = new URLSearchParams(window.location.search);
const jobId = params.get("id");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const jobDetails = document.getElementById("jobDetails");

let currentJob = null;

async function loadJobDetails() {

    if (!jobId || !/^\d+$/.test(jobId)) {
        showError("Invalid job ID.");
        return;
    }

    try {

        const response = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`);

        if (!response.ok) {
            throw new Error(
                response.status === 404
                    ? "Job not found."
                    : "Unable to load job details."
            );
        }

        const job = await response.json();

        currentJob = job;

        document.title = `${job.title} | SkillConnect`;

        document.getElementById("jobTitle").textContent =
            job.title || "Untitled Job";

        document.getElementById("recruiterName").textContent =
            `Posted by ${job.recruiterName || "Recruiter"}`;

        document.getElementById("jobLocation").textContent =
            job.location || "Not specified";

        document.getElementById("employmentType").textContent =
            job.employmentType || "Not specified";

        document.getElementById("jobSalary").textContent =
            job.salary != null
                ? new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0
                }).format(job.salary) + " / year"
                : "Not specified";

        document.getElementById("jobDescription").textContent =
            job.description || "No description available.";

        document.getElementById("createdAt").textContent =
            job.createdAt
                ? `Posted on ${new Date(job.createdAt).toLocaleDateString("en-IN")}`
                : "";

        loadingMessage.style.display = "none";
        jobDetails.style.display = "block";

        configureApplyButton();

    } catch (error) {

        showError(error.message);

    }
}

function showError(message) {
    loadingMessage.style.display = "none";
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

async function configureApplyButton() {

    const token = localStorage.getItem("skillconnect_token");
    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    const applySection = document.getElementById("applySection");

    if (!token) {
        applySection.innerHTML = `
            <a href="/login.html" class="btn btn-primary apply-btn">
                Login to Apply
            </a>
        `;
        return;
    }

    try {
        const response = await fetch("/api/users/me", {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            applySection.innerHTML = `
                <a href="/login.html" class="btn btn-primary apply-btn">
                    Login to Apply
                </a>
            `;
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to verify your account.");
        }

        const profile = await response.json();

        if (profile.role !== "FREELANCER") {
            applySection.innerHTML = `
                <div class="alert alert-info">
                    Only Freelancers can apply for jobs.
                </div>
            `;
            return;
        }

        document.getElementById("applyButton")
            .addEventListener("click", applyForJob);

    } catch (error) {
        console.error("Application access verification failed:", error);

        applySection.innerHTML = `
            <div class="alert alert-danger">
                Unable to verify your account. Please refresh the page.
            </div>
        `;
    }
}

async function applyForJob() {

   const token = localStorage.getItem("skillconnect_token");
const tokenType =
    localStorage.getItem("skillconnect_token_type") || "Bearer";
    const button = document.getElementById("applyButton");
    const message = document.getElementById("applyMessage");
    const coverLetter = document.getElementById("coverLetter").value.trim();

    message.style.display = "none";

    // Frontend validation
    if (!coverLetter) {
        message.className = "alert alert-danger mt-3";
        message.textContent = "Please enter your cover letter.";
        message.style.display = "block";
        return;
    }

    if (coverLetter.length > 2000) {
        message.className = "alert alert-danger mt-3";
        message.textContent = "Cover letter cannot exceed 2000 characters.";
        message.style.display = "block";
        return;
    }

    button.disabled = true;
    button.textContent = "Submitting...";

    try {

        const response = await fetch(
            `/api/applications/jobs/${currentJob.id}`,
            {
                method: "POST",
                headers: {
                   "Authorization": `${tokenType} ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    coverLetter: coverLetter
                })
            }
        );

        const responseText = await response.text();

        let data = {};

        try {
            data = responseText ? JSON.parse(responseText) : {};
        } catch {
            data = {};
        }

        if (!response.ok) {

            if (response.status === 401) {
                throw new Error("Your session has expired. Please log in again.");
            }

            if (response.status === 403) {
                throw new Error("Only freelancers can apply for jobs.");
            }

            if (response.status === 409) {
                throw new Error("You have already applied for this job.");
            }

            throw new Error(
                data.message ||
                data.error ||
                "Unable to submit your application."
            );
        }

        message.className = "alert alert-success mt-3";
        message.textContent = "Application submitted successfully!";
        message.style.display = "block";

        button.textContent = "Applied";
        button.disabled = true;

        document.getElementById("coverLetter").disabled = true;

    } catch (error) {

        message.className = "alert alert-danger mt-3";
        message.textContent = error.message;
        message.style.display = "block";

        button.disabled = false;
        button.textContent = "Apply Now";
    }
}
loadJobDetails();