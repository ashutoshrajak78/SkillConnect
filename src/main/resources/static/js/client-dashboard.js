(async function () {

    const API_BASE_URL = "/api";

    const token = localStorage.getItem("skillconnect_token");

    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    let editingProjectId = null;


    // Authentication check
    if (!token) {
        window.location.replace("/login.html");
        return;
    }


    // Verify user role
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
            throw new Error("Unable to verify your account.");
        }

        const profile = await response.json();

        if (profile.role !== "CLIENT") {

            switch (profile.role) {

                case "FREELANCER":
                    window.location.replace("/freelancer-dashboard.html");
                    break;

                case "RECRUITER":
                    window.location.replace("/recruiter-dashboard.html");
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

        document.body.innerHTML = `
            <h3 class="text-center mt-5">
                Unable to verify your account. Please refresh the page.
            </h3>
        `;

        return;
    }


    // HTML escaping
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


    const logoutButton = document.getElementById("logoutBtn");

    if (logoutButton) {
        logoutButton.addEventListener("click", logout);
    }


    // Load client's projects
    async function loadMyProjects() {

        const container = document.getElementById("projectsContainer");

        container.innerHTML =
            '<p class="text-muted">Loading your projects...</p>';

        try {

            const response = await fetch(`${API_BASE_URL}/projects/my`, {
                method: "GET",
                headers: {
                    "Authorization": `${tokenType} ${token}`
                }
            });

            if (response.status === 401 || response.status === 403) {
                container.innerHTML =
                    '<div class="alert alert-danger">You are not authorized to access these projects.</div>';
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to load your projects.");
            }

            const projects = await response.json();


            // Update statistics
            document.getElementById("totalProjects").textContent =
                projects.length;

            document.getElementById("openProjects").textContent =
                projects.filter(project => project.status === "OPEN").length;

            document.getElementById("closedProjects").textContent =
                projects.filter(project => project.status === "CLOSED").length;


            container.innerHTML = "";

            if (projects.length === 0) {

                container.innerHTML = `
                    <div class="alert alert-info">
                        You haven't posted any projects yet.
                        Create your first project to start finding freelancers.
                    </div>
                `;

                return;
            }


            // Display projects
            projects.forEach(project => {

                const statusClass =
                    project.status === "OPEN" ? "success" : "secondary";

                const card = document.createElement("div");

                card.className = "card shadow-sm mb-3";
                card.dataset.projectId = project.id;

                card.innerHTML = `

                    <div class="card-body">

                        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">

                            <div>

                                <h5 class="fw-bold">
                                    ${escapeHTML(project.title)}
                                </h5>

                                <p class="text-muted mb-1">
                                    <i class="bi bi-tag me-1"></i>
                                    ${escapeHTML(project.category)}
                                </p>

                                <p class="text-muted mb-1">
                                    <i class="bi bi-geo-alt me-1"></i>
                                    ${escapeHTML(project.location)}
                                </p>

                            </div>

                            <span class="badge bg-${statusClass}">
                                ${escapeHTML(project.status)}
                            </span>

                        </div>


                        <p class="project-description mt-3">
                            ${escapeHTML(project.description)}
                        </p>


                        <div class="row mt-3">

                            <div class="col-md-6 mb-2">

                                <strong>
                                    <i class="bi bi-currency-rupee"></i>
                                    Budget:
                                </strong>

                                ₹${Number(project.budget).toLocaleString("en-IN")}

                            </div>

                            <div class="col-md-6 mb-2">

                                <strong>
                                    <i class="bi bi-calendar-event me-1"></i>
                                    Deadline:
                                </strong>

                                ${project.deadline
                                    ? new Date(project.deadline + "T00:00:00").toLocaleDateString("en-IN")
                                    : "Not specified"}

                            </div>

                        </div>


                        <div class="mt-3 d-flex gap-2 flex-wrap">

                            <button class="btn btn-outline-primary btn-sm edit-project-btn">
                                <i class="bi bi-pencil me-1"></i>
                                Edit Project
                            </button>

                            <button class="btn btn-outline-danger btn-sm delete-project-btn">
                                <i class="bi bi-trash me-1"></i>
                                Delete Project
                            </button>

                            ${project.status === "OPEN"
                                ? `
                                    <button class="btn btn-outline-warning btn-sm close-project-btn">
                                        <i class="bi bi-lock me-1"></i>
                                        Close Project
                                    </button>
                                `
                                : `
                                    <button class="btn btn-outline-success btn-sm reopen-project-btn">
                                        <i class="bi bi-unlock me-1"></i>
                                        Reopen Project
                                    </button>
                                `
                            }

                            <button class="btn btn-outline-primary btn-sm view-proposals-btn">
                                <i class="bi bi-people me-1"></i>
                                View Proposals
                            </button>

                        </div>

                        <div class="proposal-panel mt-3" hidden>

                            <h6 class="fw-bold mb-2">
                                <i class="bi bi-inbox me-1"></i>
                                Freelancer Proposals
                            </h6>

                            <div class="proposals-container">
                                <p class="text-muted mb-0">
                                    Loading proposals...
                                </p>
                            </div>

                        </div>

                    </div>

                `;


                card.querySelector(".edit-project-btn")
                    .addEventListener("click", () => {
                        editProject(project);
                    });


                card.querySelector(".delete-project-btn")
                    .addEventListener("click", () => {
                        deleteProject(project.id, project.title);
                    });

                const closeButton = card.querySelector(".close-project-btn");
                const reopenButton = card.querySelector(".reopen-project-btn");

                if (closeButton) {
                    closeButton.addEventListener("click", () => {
                        changeProjectStatus(project.id, "close");
                    });
                }

                if (reopenButton) {
                    reopenButton.addEventListener("click", () => {
                        changeProjectStatus(project.id, "reopen");
                    });
                }
                card.querySelector(".view-proposals-btn")
                    .addEventListener("click", event => {
                        toggleProjectProposals(
                            project.id,
                            card,
                            event.currentTarget
                        );
                    });


                container.appendChild(card);

            });


        } catch (error) {

            console.error(error);

            container.innerHTML = `
                <div class="alert alert-danger">
                    Unable to load your projects. Please try again.
                </div>
            `;

        }

    }


    // Create or update project
    document.getElementById("projectForm")
        .addEventListener("submit", async function (event) {

            event.preventDefault();

            const message = document.getElementById("projectMessage");

            const submitButton =
                document.getElementById("projectSubmitButton");


            const projectData = {

                title: document.getElementById("projectTitle").value.trim(),

                description: document.getElementById("projectDescription").value.trim(),

                category: document.getElementById("projectCategory").value.trim(),

                budget: Number(document.getElementById("projectBudget").value),

                location: document.getElementById("projectLocation").value.trim(),

                deadline: document.getElementById("projectDeadline").value

            };


            message.innerHTML = "";


            if (projectData.budget <= 0 ||
                !Number.isFinite(projectData.budget)) {

                message.innerHTML = `
                    <div class="alert alert-danger">
                        Please enter a valid project budget.
                    </div>
                `;

                return;
            }


            if (projectData.deadline &&
                projectData.deadline < new Date().toISOString().split("T")[0]) {

                message.innerHTML = `
                    <div class="alert alert-danger">
                        Project deadline cannot be in the past.
                    </div>
                `;

                return;
            }


            submitButton.disabled = true;

            submitButton.textContent =
                editingProjectId ? "Updating..." : "Submitting...";


            try {

                const url = editingProjectId
                    ? `${API_BASE_URL}/projects/${editingProjectId}`
                    : `${API_BASE_URL}/projects`;

                const method = editingProjectId ? "PUT" : "POST";


                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `${tokenType} ${token}`
                    },

                    body: JSON.stringify(projectData)

                });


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
                        "Unable to save project."
                    );

                }


                const wasEditing = editingProjectId !== null;


                message.innerHTML = `

                    <div class="alert alert-success">

                        ${wasEditing
                            ? "Project updated successfully!"
                            : "Project created successfully!"}

                    </div>

                `;


                this.reset();

                editingProjectId = null;

                resetProjectForm();


                await loadMyProjects();


            } catch (error) {

                console.error(error);

                message.innerHTML = `

                    <div class="alert alert-danger">
                        ${escapeHTML(error.message)}
                    </div>

                `;

            } finally {

                submitButton.disabled = false;

                submitButton.textContent =
                    editingProjectId !== null
                        ? "Update Project"
                        : "Submit Project";

            }

        });


    // Show or hide proposals submitted for a project
    async function toggleProjectProposals(projectId, projectCard, button) {

        const panel = projectCard.querySelector(".proposal-panel");

        const proposalsContainer =
            projectCard.querySelector(".proposals-container");


        if (!panel.hidden) {

            panel.hidden = true;

            button.innerHTML =
                '<i class="bi bi-people me-1"></i> View Proposals';

            return;
        }


        panel.hidden = false;

        button.innerHTML =
            '<i class="bi bi-chevron-up me-1"></i> Hide Proposals';

        proposalsContainer.innerHTML =
            '<p class="text-muted mb-0">Loading proposals...</p>';


        try {

            const response = await fetch(
                `${API_BASE_URL}/project-proposals/project/${projectId}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `${tokenType} ${token}`
                    }
                }
            );


            const responseText = await response.text();

            let proposals = [];

            try {
                proposals = responseText ? JSON.parse(responseText) : [];
            } catch {
                proposals = [];
            }


            if (!response.ok) {

                throw new Error(
                    proposals.message ||
                    proposals.error ||
                    "Unable to load project proposals."
                );

            }


            renderProjectProposals(proposals, proposalsContainer);


        } catch (error) {

            console.error("Proposal loading failed:", error);

            proposalsContainer.innerHTML = `
                <div class="alert alert-danger mb-0">
                    ${escapeHTML(error.message)}
                </div>
            `;

        }

    }


    // Render proposals received for a project
    function renderProjectProposals(proposals, container) {

        container.innerHTML = "";


        if (!Array.isArray(proposals) || proposals.length === 0) {

            container.innerHTML = `
                <div class="alert alert-info mb-0">
                    No proposals have been submitted for this project yet.
                </div>
            `;

            return;
        }


        proposals.forEach(proposal => {

            const status =
                String(proposal.status || "PENDING").toUpperCase();

            const statusClass =
                status === "ACCEPTED" ? "success" :
                status === "REJECTED" ? "danger" : "warning";


            const submittedDate = proposal.submittedAt
                ? new Date(proposal.submittedAt).toLocaleString("en-IN")
                : "Not available";


            const proposalCard = document.createElement("div");

            proposalCard.className = "proposal-card";

            proposalCard.innerHTML = `

                <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">

                    <div>

                        <h6 class="fw-bold mb-1">
                            ${escapeHTML(proposal.freelancerName || "Freelancer")}
                        </h6>

                        <p class="text-muted small mb-1">
                            ${escapeHTML(proposal.freelancerEmail || "")}
                        </p>

                    </div>

                    <span class="badge bg-${statusClass}">
                        ${escapeHTML(status)}
                    </span>

                </div>


                <p class="mb-2 mt-3">

                    <strong>Proposed Budget:</strong>

                    ₹${Number(proposal.proposedBudget || 0).toLocaleString("en-IN")}

                </p>


                <p class="proposal-cover-letter mb-2">
                    ${escapeHTML(proposal.coverLetter || "No cover letter provided.")}
                </p>


                <p class="text-muted small mb-3">
                    Submitted: ${escapeHTML(submittedDate)}
                </p>


                ${
                    status === "PENDING"
                        ? `
                            <div class="d-flex gap-2 flex-wrap">

                                <button type="button"
                                        class="btn btn-primary btn-sm accept-proposal-btn">

                                    <i class="bi bi-check-lg me-1"></i>
                                    Accept

                                </button>

                                <button type="button"
                                        class="btn btn-outline-danger btn-sm reject-proposal-btn">

                                    <i class="bi bi-x-lg me-1"></i>
                                    Reject

                                </button>

                            </div>
                        `
                        : ""
                }

            `;


            const acceptButton =
                proposalCard.querySelector(".accept-proposal-btn");

            const rejectButton =
                proposalCard.querySelector(".reject-proposal-btn");


            if (acceptButton) {

                acceptButton.addEventListener("click", () => {

                    updateProposalStatus(
                        proposal.id,
                        "ACCEPTED",
                        acceptButton,
                        rejectButton,
                        container
                    );

                });

            }


            if (rejectButton) {

                rejectButton.addEventListener("click", () => {

                    updateProposalStatus(
                        proposal.id,
                        "REJECTED",
                        rejectButton,
                        acceptButton,
                        container
                    );

                });

            }


            container.appendChild(proposalCard);

        });

    }


    // Accept or reject a freelancer's proposal
    async function updateProposalStatus(
        proposalId,
        status,
        clickedButton,
        otherButton,
        container
    ) {

        const action = status === "ACCEPTED" ? "accept" : "reject";


        if (!confirm(`Are you sure you want to ${action} this proposal?`)) {
            return;
        }


        clickedButton.disabled = true;

        if (otherButton) {
            otherButton.disabled = true;
        }


        clickedButton.textContent =
            status === "ACCEPTED" ? "Accepting..." : "Rejecting...";


        try {

            const response = await fetch(
                `${API_BASE_URL}/project-proposals/${proposalId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `${tokenType} ${token}`
                    },
                    body: JSON.stringify({ status: status })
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
                    `Unable to ${action} proposal.`
                );

            }


            const projectCard = container.closest(".card");

            const projectId = projectCard?.dataset.projectId;


            if (!projectId) {

                throw new Error(
                    "Proposal status updated, but project could not be identified."
                );

            }


            const refreshed = await fetch(
                `${API_BASE_URL}/project-proposals/project/${projectId}`,
                {
                    headers: {
                        "Authorization": `${tokenType} ${token}`
                    }
                }
            );


            if (!refreshed.ok) {

                throw new Error(
                    "Status updated, but proposals could not be refreshed."
                );

            }


            renderProjectProposals(
                await refreshed.json(),
                container
            );


        } catch (error) {

            console.error(error);

            alert(error.message);

            clickedButton.disabled = false;

            if (otherButton) {
                otherButton.disabled = false;
            }

            clickedButton.textContent =
                status === "ACCEPTED" ? "Accept" : "Reject";

        }

    }


    // Edit project
    function editProject(project) {

        editingProjectId = project.id;


        document.getElementById("projectTitle").value =
            project.title || "";

        document.getElementById("projectDescription").value =
            project.description || "";

        document.getElementById("projectCategory").value =
            project.category || "";

        document.getElementById("projectBudget").value =
            project.budget || "";

        document.getElementById("projectLocation").value =
            project.location || "";

        document.getElementById("projectDeadline").value =
            project.deadline || "";


        document.getElementById("projectFormHeading").textContent =
            "Edit Project";

        document.getElementById("projectSubmitButton").textContent =
            "Update Project";

        document.getElementById("cancelEditButton").style.display =
            "inline-block";


        const section =
            document.getElementById("createProjectSection");

        bootstrap.Collapse.getOrCreateInstance(section, {
            toggle: false
        }).show();


        section.scrollIntoView({
            behavior: "smooth"
        });

    }


    // Reset form after editing
    function resetProjectForm() {

        editingProjectId = null;

        document.getElementById("projectFormHeading").textContent =
            "Post a New Project";

        document.getElementById("projectSubmitButton").textContent =
            "Submit Project";

        document.getElementById("cancelEditButton").style.display =
            "none";

        document.getElementById("projectMessage").innerHTML = "";

    }


    // Cancel editing
    document.getElementById("cancelEditButton")
        .addEventListener("click", function () {

            document.getElementById("projectForm").reset();

            resetProjectForm();

            bootstrap.Collapse.getOrCreateInstance(
                document.getElementById("createProjectSection"),
                { toggle: false }
            ).hide();

        });

    // Close or reopen a project
    async function changeProjectStatus(projectId, action) {

        const actionText = action === "close" ? "close" : "reopen";

        const confirmed = confirm(
            `Are you sure you want to ${actionText} this project?`
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(
                `${API_BASE_URL}/projects/${projectId}/${action}`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `${tokenType} ${token}`
                    }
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
                    `Unable to ${actionText} project.`
                );
            }

            alert(
                action === "close"
                    ? "Project closed successfully!"
                    : "Project reopened successfully!"
            );

            await loadMyProjects();

        } catch (error) {

            console.error(error);

            alert(error.message);

        }
    }

    // Delete project
    async function deleteProject(projectId, projectTitle) {

        const confirmed = confirm(
            `Are you sure you want to delete "${projectTitle}"?`
        );

        if (!confirmed) {
            return;
        }


        try {

            const response = await fetch(
                `${API_BASE_URL}/projects/${projectId}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization": `${tokenType} ${token}`
                    }
                }
            );


            if (!response.ok) {
                throw new Error("Unable to delete project.");
            }


            alert("Project deleted successfully!");

            await loadMyProjects();


        } catch (error) {

            console.error(error);

            alert(error.message);

        }

    }


    // Initialize dashboard
    loadMyProjects();
    loadSentInvitations();

    // Load work requests sent to freelancers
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
            throw new Error("Unable to load sent work requests.");
        }

        const invitations = await response.json();

        // Update statistics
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
                    You haven't sent any work requests yet.
                    Visit Find Freelancers to send your first work request.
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

            const invitationDate = invitation.createdAt
                ? new Date(invitation.createdAt).toLocaleString("en-IN")
                : "N/A";

            const card = document.createElement("div");

            card.className = "card shadow-sm mb-3";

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

                    <h6>Work Request Message</h6>

                    <p class="mb-0" style="white-space: pre-wrap;">
                        ${escapeHTML(invitation.message)}
                    </p>

                </div>
            `;

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Sent work requests error:", error);

        container.innerHTML = `
            <div class="alert alert-danger">
                Unable to load sent work requests. Please try again.
            </div>
        `;

    }

}

})();