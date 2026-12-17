(async function () {

    const API_BASE_URL = "/api";

    const token = localStorage.getItem("skillconnect_token");
    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    // Check authentication.
    if (!token) {
        window.location.replace("/login.html");
        return;
    }

    // Verify the logged-in user's role.
    try {

        const response = await fetch(`${API_BASE_URL}/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            window.location.replace("/login.html");
            return;
        }

        if (!response.ok) {
            document.body.innerHTML =
                "<h3 class='text-center mt-5'>Unable to verify your account. Please try again.</h3>";
            return;
        }

        const profile = await response.json();

        if (profile.role !== "RECRUITER") {

            switch (profile.role) {

                case "FREELANCER":
                    window.location.replace("/freelancer-dashboard.html");
                    break;

                case "ADMIN":
                    window.location.replace("/admin-dashboard.html");
                    break;

                default:
                    window.location.replace("/");
            }

            return;
        }

    } catch (error) {

        console.error("Role verification failed:", error);

        document.body.innerHTML =
            "<h3 class='text-center mt-5'>Unable to verify your account. Please refresh the page.</h3>";

        return;
    }

    // Recruiter dashboard initialization starts here.

    let editingJobId = null;

// Load recruiter's jobs
async function loadMyJobs() {

    const jobsContainer = document.getElementById("jobsContainer");

    try {
        const response = await fetch(`${API_BASE_URL}/jobs/my`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            jobsContainer.textContent = "You are not authorized to access this dashboard.";
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load your jobs.");
        }

        const jobs = await response.json();

        // Update statistics
        document.getElementById("totalJobs").textContent = jobs.length;

        document.getElementById("pendingJobs").textContent =
            jobs.filter(job => job.status === "PENDING").length;

        document.getElementById("approvedJobs").textContent =
            jobs.filter(job => job.status === "APPROVED").length;

        document.getElementById("rejectedJobs").textContent =
            jobs.filter(job => job.status === "REJECTED").length;

        // Display jobs
        jobsContainer.innerHTML = "";

        if (jobs.length === 0) {
            jobsContainer.innerHTML =
                '<div class="alert alert-info">You have not posted any jobs yet.</div>';
            return;
        }

        jobs.forEach(job => {

            const statusClass = {
                PENDING: "warning",
                APPROVED: "success",
                REJECTED: "danger"
            }[job.status] || "secondary";

            const card = document.createElement("div");
            card.className = "card shadow-sm border-0 mb-3";

            card.innerHTML = `
                <div class="card-body">

                    <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">

                        <div>
                            <h5 class="fw-bold">${escapeHTML(job.title)}</h5>
                            <p class="text-muted mb-1">
                                ${escapeHTML(job.location)} |
                                ${escapeHTML(job.employmentType)}
                            </p>
                            <p class="mb-1">
                                Salary: ₹${Number(job.salary).toLocaleString("en-IN")}
                            </p>
                        </div>

                        <span class="badge bg-${statusClass}">
                            ${escapeHTML(job.status)}
                        </span>

                    </div>

                    <p class="mt-3 mb-0">
                        ${escapeHTML(job.description)}
                    </p>

                    <div class="mt-3 d-flex gap-2 flex-wrap">
                        <button class="btn btn-outline-primary btn-sm view-applications-btn">
                            View Applications
                        </button>

                        <button class="btn btn-outline-warning btn-sm edit-job-btn">
                            Edit Job
                        </button>

                        <button class="btn btn-outline-danger btn-sm delete-job-btn">
                            Delete Job
                        </button>
                    </div>

                </div>
            `;

            card.querySelector(".view-applications-btn")
                .addEventListener("click", () => {
                    loadApplications(job.id);
                });

                card.querySelector(".delete-job-btn")
                .addEventListener("click", () => {
                    deleteJob(job.id, job.title);
                });

                card.querySelector(".edit-job-btn")
                .addEventListener("click", () => {
                    editJob(job);
                });

            jobsContainer.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        jobsContainer.innerHTML =
            '<div class="alert alert-danger">Unable to load your jobs. Please try again.</div>';
    }
}

// Prevent HTML injection when displaying API data
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Logout
function logout() {
    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");
    window.location.href = "/login.html";
}

// Load applications for a selected job
async function loadApplications(jobId) {

    const container = document.getElementById("applicationsContainer");

    container.innerHTML = '<p class="text-muted">Loading applications...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/applications/job/${jobId}`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load applications.");
        }

        const applications = await response.json();

        container.innerHTML = "";

        if (applications.length === 0) {
            container.innerHTML =
                '<div class="alert alert-info">No applications received for this job yet.</div>';
            return;
        }

        applications.forEach(application => {

            const statusClass = {
                PENDING: "warning",
                ACCEPTED: "success",
                REJECTED: "danger"
            }[application.status] || "secondary";

            const card = document.createElement("div");
            card.className = "card shadow-sm border-0 mb-3";

            card.innerHTML = `
                <div class="card-body">

                    <div class="d-flex justify-content-between flex-wrap gap-2">

                        <div>
                            <h5 class="fw-bold">
                                ${escapeHTML(application.freelancerName)}
                            </h5>

                            <p class="text-muted mb-1">
                                ${escapeHTML(application.freelancerEmail)}
                            </p>

                            <small class="text-muted">
                                Applied: ${application.appliedAt
                                    ? new Date(application.appliedAt).toLocaleString()
                                    : "N/A"}
                            </small>
                        </div>

                        <span class="badge bg-${statusClass} align-self-start">
                            ${escapeHTML(application.status)}
                        </span>

                    </div>

                    <hr>

                    <h6>Cover Letter</h6>

                    <p class="mb-3" style="white-space: pre-wrap;">${escapeHTML(application.coverLetter)}</p>

                    ${
                        application.status === "PENDING"
                        ? `
                            <button class="btn btn-success btn-sm accept-btn">
                                Accept
                            </button>

                            <button class="btn btn-danger btn-sm reject-btn">
                                Reject
                            </button>
                        `
                        : ""
                    }

                </div>
            `;

            const acceptButton = card.querySelector(".accept-btn");
            const rejectButton = card.querySelector(".reject-btn");

            if (acceptButton) {
                acceptButton.addEventListener("click", () => {
                    updateApplicationStatus(application.id, "ACCEPTED", jobId);
                });
            }

            if (rejectButton) {
                rejectButton.addEventListener("click", () => {
                    updateApplicationStatus(application.id, "REJECTED", jobId);
                });
            }

            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);

        container.innerHTML =
            '<div class="alert alert-danger">Unable to load applications. Please try again.</div>';
    }
}


// Update application status
async function updateApplicationStatus(applicationId, status, jobId) {

    const confirmed = confirm(`Are you sure you want to ${status.toLowerCase()} this application?`);

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/applications/${applicationId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${tokenType} ${token}`
                },
                body: JSON.stringify({ status: status })
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update application status.");
        }

        alert(`Application ${status.toLowerCase()} successfully!`);

        // Refresh applications
        loadApplications(jobId);

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// Initialize dashboard
loadMyJobs();
loadSentInvitations();

// Post a new job
document.getElementById("postJobForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const message = document.getElementById("postJobMessage");
    const submitButton = this.querySelector('button[type="submit"]');

    const jobData = {
        title: document.getElementById("jobTitle").value.trim(),
        description: document.getElementById("jobDescription").value.trim(),
        location: document.getElementById("jobLocation").value.trim(),
        salary: Number(document.getElementById("jobSalary").value),
        employmentType: document.getElementById("employmentType").value
    };

    message.innerHTML = "";

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {

        const url = editingJobId
            ? `${API_BASE_URL}/jobs/${editingJobId}`
            : `${API_BASE_URL}/jobs`;

        const method = editingJobId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `${tokenType} ${token}`
            },
            body: JSON.stringify(jobData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || "Unable to post job.");
        }

        const wasEditing = editingJobId !== null;

        message.innerHTML = `
            <div class="alert alert-success">
                ${wasEditing
                    ? "Job updated successfully! It is awaiting admin approval again."
                    : "Job posted successfully! It is awaiting admin approval."}
            </div>
        `;

        this.reset();

        editingJobId = null;

        document.querySelector("#postJobSection h4").textContent = "Post a New Job";

        submitButton.textContent = "Submit Job";

        // Refresh job list and statistics
        await loadMyJobs();

    } catch (error) {

        console.error(error);

        message.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
            </div>
        `;

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = editingJobId !== null
            ? "Update Job"
            : "Submit Job";
    }
});

async function deleteJob(jobId, jobTitle) {

    const confirmed = confirm(
        `Are you sure you want to delete "${jobTitle}"?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to delete job.");
        }

        alert("Job deleted successfully!");

        await loadMyJobs();

        document.getElementById("applicationsContainer").innerHTML =
            '<p class="text-muted">Select a job to view its applications.</p>';

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

function editJob(job) {

    editingJobId = job.id;

    document.getElementById("jobTitle").value = job.title;
    document.getElementById("jobDescription").value = job.description;
    document.getElementById("jobLocation").value = job.location;
    document.getElementById("jobSalary").value = job.salary;
    document.getElementById("employmentType").value = job.employmentType;

    document.querySelector("#postJobSection h4").textContent = "Edit Job";

    const submitButton = document.querySelector(
        '#postJobForm button[type="submit"]'
    );

    submitButton.textContent = "Update Job";

    const postJobSection = document.getElementById("postJobSection");

    bootstrap.Collapse.getOrCreateInstance(postJobSection, {
        toggle: false
    }).show();

    postJobSection.scrollIntoView({
        behavior: "smooth"
    });
}

// Load invitations sent to freelancers
async function loadSentInvitations() {

    const container = document.getElementById("sentInvitationsContainer");

    try {

        const response = await fetch(
            `${API_BASE_URL}/freelancer-invitations/sent`,
            {
                method: "GET",
                headers: {
                    "Authorization": `${tokenType} ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load sent invitations.");
        }

        const invitations = await response.json();

        // Update invitation statistics
        document.getElementById("totalInvitations").textContent =
            invitations.length;

        document.getElementById("pendingInvitations").textContent =
            invitations.filter(item => item.status === "PENDING").length;

        document.getElementById("acceptedInvitations").textContent =
            invitations.filter(item => item.status === "ACCEPTED").length;

        document.getElementById("rejectedInvitations").textContent =
            invitations.filter(item => item.status === "REJECTED").length;

        container.innerHTML = "";

        if (invitations.length === 0) {

            container.innerHTML = `
                <div class="alert alert-info">
                    You haven't sent any freelancer invitations yet.
                    Visit Find Freelancers to invite someone.
                </div>
            `;

            return;
        }

        invitations.forEach(invitation => {

            const statusClass = {
                PENDING: "warning",
                ACCEPTED: "success",
                REJECTED: "danger"
            }[invitation.status] || "secondary";

            const card = document.createElement("div");

            card.className = "card shadow-sm mb-3";

            const invitationDate = invitation.createdAt
                ? new Date(invitation.createdAt).toLocaleString()
                : "N/A";

            card.innerHTML = `

                <div class="card-body">

                    <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">

                        <div>

                            <h5 class="fw-bold">
                                ${escapeHTML(invitation.title)}
                            </h5>

                            <p class="text-muted mb-1">
                                Freelancer:
                                ${escapeHTML(invitation.freelancerName)}
                            </p>

                            <p class="text-muted mb-1">
                                ${escapeHTML(invitation.freelancerEmail)}
                            </p>

                            <small class="text-muted">
                                Sent: ${escapeHTML(invitationDate)}
                            </small>

                        </div>

                        <span class="badge bg-${statusClass}">
                            ${escapeHTML(invitation.status)}
                        </span>

                    </div>

                    <hr>

                    <h6>Invitation Message</h6>

                    <p class="mb-0" style="white-space: pre-wrap;">
                        ${escapeHTML(invitation.message)}
                    </p>

                </div>
            `;

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Sent invitations error:", error);

        container.innerHTML = `
            <div class="alert alert-danger">
                Unable to load sent invitations. Please try again.
            </div>
        `;
    }
}

})();