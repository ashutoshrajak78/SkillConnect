document.addEventListener("DOMContentLoaded", function () {

    const API_BASE_URL = "";
    const token = localStorage.getItem("skillconnect_token");
    const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

    const projectsContainer = document.getElementById("projectsContainer");
    const projectCount = document.getElementById("projectCount");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const searchBtn = document.getElementById("searchBtn");
    const resetBtn = document.getElementById("resetBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const proposalForm = document.getElementById("proposalForm");
    const proposalModalElement = document.getElementById("proposalModal");
    const proposalModal = new bootstrap.Modal(proposalModalElement);

    const messageBox = document.getElementById("messageBox");
    const proposalMessage = document.getElementById("proposalMessage");

    let allProjects = [];
    let currentUser = null;

    // Authentication check
    if (!token) {
        window.location.href = "/login.html";
        return;
    }

    function getHeaders() {
        return {
            "Authorization": `${tokenType} ${token}`,
            "Content-Type": "application/json"
        };
    }

    function showMessage(element, message, type = "danger") {
        element.textContent = message;
        element.className = `alert alert-${type}`;
        element.classList.remove("d-none");
    }

    function hideMessage(element) {
        element.classList.add("d-none");
    }

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");
            window.location.href = "/";
        });
    }

    // Verify current user
    async function verifyUser() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/users/me`, {
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error("Session expired. Please login again.");
            }

            currentUser = await response.json();

            if (currentUser.role !== "FREELANCER") {
                window.location.href = "/login.html";
                return false;
            }

            return true;

        } catch (error) {
            alert(error.message);

            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            window.location.href = "/login.html";
            return false;
        }
    }

    // Load all open projects
    async function loadProjects() {
        projectsContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="spinner-border text-danger"></div>
                <p class="text-muted mt-3">Loading projects...</p>
            </div>
        `;

        hideMessage(messageBox);

        try {
            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: "GET",
                headers: getHeaders()
            });

            if (!response.ok) {
                throw new Error("Unable to load projects.");
            }

            allProjects = await response.json();

            renderProjects(allProjects);

        } catch (error) {
            projectsContainer.innerHTML = "";
            showMessage(messageBox, error.message);
        }
    }

    // Render projects
    function renderProjects(projects) {

        projectsContainer.innerHTML = "";

        projectCount.textContent =
            `${projects.length} project${projects.length !== 1 ? "s" : ""}`;

        if (!projects || projects.length === 0) {
            projectsContainer.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h5>No projects found</h5>
                    <p class="text-muted">
                        Check back later for new opportunities.
                    </p>
                </div>
            `;
            return;
        }

        projects.forEach(project => {

            const card = document.createElement("div");
            card.className = "col-lg-4 col-md-6";

            const title = escapeHTML(project.title || "Untitled Project");
            const description = escapeHTML(project.description || "");
            const category = escapeHTML(project.category || "Other");
            const location = escapeHTML(project.location || "Remote");
            const clientName = escapeHTML(project.clientName || "Client");

            const budget = project.budget != null
                ? Number(project.budget).toLocaleString("en-IN")
                : "Negotiable";

            const deadline = project.deadline
                ? new Date(project.deadline + "T00:00:00").toLocaleDateString("en-IN")
                : "Not specified";

            card.innerHTML = `
                <div class="card h-100 bg-dark text-light border-secondary">

                    <div class="card-body d-flex flex-column">

                        <span class="badge bg-danger align-self-start mb-3">
                            ${category}
                        </span>

                        <h5 class="card-title fw-bold">${title}</h5>

                        <p class="text-muted small">
                            Posted by ${clientName}
                        </p>

                        <p class="card-text">
                            ${description.length > 160
                                ? description.substring(0, 160) + "..."
                                : description}
                        </p>

                        <hr class="border-secondary">

                        <p class="mb-2">
                            <strong>Budget:</strong> ₹${budget}
                        </p>

                        <p class="mb-2">
                            <strong>Location:</strong> ${location}
                        </p>

                        <p class="mb-3">
                            <strong>Deadline:</strong> ${deadline}
                        </p>

                        <button class="btn btn-danger mt-auto apply-btn">
                            Submit Proposal
                        </button>

                    </div>
                </div>
            `;

            card.querySelector(".apply-btn").addEventListener("click", function () {
                openProposalModal(project);
            });

            projectsContainer.appendChild(card);
        });
    }

    // Escape HTML to prevent unsafe content injection
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    // Search and category filter
    function filterProjects() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedCategory = categoryFilter.value.toLowerCase();

        const filteredProjects = allProjects.filter(project => {

            const title = (project.title || "").toLowerCase();
            const category = (project.category || "").toLowerCase();
            const description = (project.description || "").toLowerCase();

            const matchesSearch =
                title.includes(searchText) ||
                category.includes(searchText) ||
                description.includes(searchText);

            const matchesCategory =
                !selectedCategory ||
                category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        renderProjects(filteredProjects);
    }

    searchBtn.addEventListener("click", filterProjects);

    searchInput.addEventListener("input", filterProjects);

    categoryFilter.addEventListener("change", filterProjects);

    resetBtn.addEventListener("click", function () {
        searchInput.value = "";
        categoryFilter.value = "";
        renderProjects(allProjects);
    });

    // Open proposal modal
    function openProposalModal(project) {

        proposalForm.reset();

        hideMessage(proposalMessage);

        document.getElementById("proposalProjectId").value = project.id;

        document.getElementById("proposalProjectTitle").textContent =
            `Project: ${project.title}`;

        proposalModal.show();
    }

    // Submit proposal
    proposalForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        hideMessage(proposalMessage);

        const projectId =
            document.getElementById("proposalProjectId").value;

        const proposedBudget =
            Number(document.getElementById("proposedBudget").value);

        const coverLetter =
            document.getElementById("coverLetter").value.trim();

        const submitButton =
            document.getElementById("submitProposalBtn");

        if (!proposedBudget || proposedBudget <= 0) {
            showMessage(proposalMessage, "Enter a valid proposed budget.");
            return;
        }

        if (!coverLetter) {
            showMessage(proposalMessage, "Please enter your cover letter.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/project-proposals/project/${projectId}`,
                {
                    method: "POST",
                    headers: getHeaders(),
                    body: JSON.stringify({
                        proposedBudget: proposedBudget,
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
                throw new Error(
                    data.message ||
                    data.error ||
                    "Unable to submit proposal."
                );
            }

            showMessage(
                proposalMessage,
                "Proposal submitted successfully!",
                "success"
            );

            submitButton.textContent = "Submitted";

            setTimeout(() => {
                proposalModal.hide();
                loadProjects();
            }, 1200);

        } catch (error) {

            showMessage(proposalMessage, error.message);

            submitButton.disabled = false;
            submitButton.textContent = "Submit Proposal";
        }
    });

    // Initialize
    async function initialize() {
        const isValidUser = await verifyUser();

        if (isValidUser) {
            await loadProjects();
        }
    }

    initialize();

});