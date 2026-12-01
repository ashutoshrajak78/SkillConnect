const token = localStorage.getItem("skillconnect_token");
const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

let currentPage = 0;
const pageSize = 10;
let totalPages = 0;

const jobsTableBody = document.getElementById("jobsTableBody");
const statusFilter = document.getElementById("statusFilter");
const messageBox = document.getElementById("messageBox");


// Check authentication
if (!token) {
    window.location.href = "/login.html";
}


// API Request Helper
async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Authorization": `${tokenType} ${token}`,
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (response.status === 401) {
        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");
        window.location.href = "/login.html";
        throw new Error("Session expired. Please login again.");
    }

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data?.message || `Request failed (${response.status})`
        );
    }

    return data;
}


// Display Message
function showMessage(message, type = "success") {

    messageBox.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHTML(message)}
            <button type="button" class="btn-close"
                    data-bs-dismiss="alert"></button>
        </div>
    `;

    window.scrollTo({ top: 0, behavior: "smooth" });
}


// Escape HTML
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Format Date
function formatDate(dateValue) {

    if (!dateValue) {
        return "N/A";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// Format Salary
function formatSalary(salary) {

    if (salary === null || salary === undefined) {
        return "Not specified";
    }

    return "₹" + Number(salary).toLocaleString("en-IN");
}


// Load Jobs
async function loadJobs() {

    jobsTableBody.innerHTML = `
        <tr>
            <td colspan="7" class="text-center py-4">
                Loading jobs...
            </td>
        </tr>
    `;

    try {

        const status = statusFilter.value;

        const data = await apiRequest(
            `/api/admin/jobs?status=${encodeURIComponent(status)}&page=${currentPage}&size=${pageSize}`
        );

        totalPages = data.totalPages || 0;

        displayJobs(data.content || []);

        updatePagination(data);

    } catch (error) {

        jobsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");
    }
}


// Display Jobs
function displayJobs(jobs) {

    if (!jobs.length) {

        jobsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    No jobs found for this status.
                </td>
            </tr>
        `;

        return;
    }

    jobsTableBody.innerHTML = jobs.map(job => {

        const statusClass = {
            PENDING: "bg-warning text-dark",
            APPROVED: "bg-success",
            REJECTED: "bg-danger"
        }[job.status] || "bg-secondary";

        let actions = `
            <button class="btn btn-outline-primary btn-sm mb-1"
                    onclick="viewJob(${job.id})">
                View
            </button>
        `;

        if (job.status === "PENDING") {

            actions += `
                <button class="btn btn-success btn-sm mb-1"
                        onclick="approveJob(${job.id})">
                    Approve
                </button>

                <button class="btn btn-danger btn-sm mb-1"
                        onclick="rejectJob(${job.id})">
                    Reject
                </button>
            `;
        }

        return `
            <tr>
                <td>${job.id}</td>

                <td>
                    <strong>${escapeHTML(job.title)}</strong>
                    <br>
                    <small class="text-muted">
                        ${escapeHTML(job.location || "Location not specified")}
                    </small>
                </td>

                <td>
                    ${escapeHTML(job.recruiterName || "N/A")}
                    <br>
                    <small class="text-muted">
                        ${escapeHTML(job.recruiterEmail || "")}
                    </small>
                </td>

                <td>${escapeHTML(formatSalary(job.salary))}</td>

                <td>${formatDate(job.createdAt)}</td>

                <td>
                    <span class="badge ${statusClass}">
                        ${escapeHTML(job.status)}
                    </span>
                </td>

                <td>${actions}</td>
            </tr>
        `;

    }).join("");
}


// Update Pagination
function updatePagination(data) {

    document.getElementById("paginationInfo").textContent =
        data.totalPages > 0
            ? `Page ${currentPage + 1} of ${data.totalPages} | Total Jobs: ${data.totalElements}`
            : "No jobs found";

    document.getElementById("prevPageBtn").disabled =
        currentPage <= 0;

    document.getElementById("nextPageBtn").disabled =
        data.last === true || totalPages === 0;
}


// View Job Details
async function viewJob(jobId) {

    try {

        // Fetch the selected job from the current moderation status.
        const status = statusFilter.value;

        const data = await apiRequest(
            `/api/admin/jobs?status=${encodeURIComponent(status)}&page=${currentPage}&size=${pageSize}`
        );

        const job = (data.content || []).find(
            item => item.id === jobId
        );

        if (!job) {
            throw new Error("Job details could not be found.");
        }

        document.getElementById("jobDetailsBody").innerHTML = `

            <div class="mb-3">
                <h4>${escapeHTML(job.title)}</h4>
                <span class="badge bg-secondary">
                    ${escapeHTML(job.status)}
                </span>
            </div>

            <hr>

            <h6>Description</h6>
            <p style="white-space: pre-wrap;">${escapeHTML(job.description || "No description available.")}</p>

            <div class="row mt-4">

                <div class="col-md-6 mb-3">
                    <strong>Location</strong>
                    <p>${escapeHTML(job.location || "N/A")}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Salary</strong>
                    <p>${escapeHTML(formatSalary(job.salary))}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Employment Type</strong>
                    <p>${escapeHTML(job.employmentType || "N/A")}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Submitted On</strong>
                    <p>${formatDate(job.createdAt)}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Recruiter Name</strong>
                    <p>${escapeHTML(job.recruiterName || "N/A")}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Recruiter Email</strong>
                    <p>${escapeHTML(job.recruiterEmail || "N/A")}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Recruiter ID</strong>
                    <p>${escapeHTML(job.recruiterId ?? "N/A")}</p>
                </div>

                <div class="col-md-6 mb-3">
                    <strong>Last Updated</strong>
                    <p>${formatDate(job.updatedAt)}</p>
                </div>

            </div>
        `;

        const modal = new bootstrap.Modal(
            document.getElementById("jobDetailsModal")
        );

        modal.show();

    } catch (error) {

        showMessage(error.message, "danger");
    }
}


// Approve Job
async function approveJob(jobId) {

    const confirmed = confirm(
        "Are you sure you want to approve this job?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/api/admin/jobs/${jobId}/approve`,
            {
                method: "PATCH"
            }
        );

        showMessage("Job approved successfully!");

        await loadJobs();

    } catch (error) {

        showMessage(error.message, "danger");
    }
}


// Reject Job
async function rejectJob(jobId) {

    const confirmed = confirm(
        "Are you sure you want to reject this job?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/api/admin/jobs/${jobId}/reject`,
            {
                method: "PATCH"
            }
        );

        showMessage("Job rejected successfully!");

        await loadJobs();

    } catch (error) {

        showMessage(error.message, "danger");
    }
}


// Pagination Events
document.getElementById("prevPageBtn").addEventListener("click", () => {

    if (currentPage > 0) {
        currentPage--;
        loadJobs();
    }

});

document.getElementById("nextPageBtn").addEventListener("click", () => {

    if (currentPage < totalPages - 1) {
        currentPage++;
        loadJobs();
    }

});


// Status Filter Event
statusFilter.addEventListener("change", () => {

    currentPage = 0;
    loadJobs();

});


// Logout
function logout() {

    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");

    window.location.href = "/login.html";
}


// Initial Load
loadJobs();