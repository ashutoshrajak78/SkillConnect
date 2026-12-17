(async function () {

    const token = localStorage.getItem("skillconnect_token");

    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const dashboardContent = document.getElementById("dashboardContent");

    const applicationsContainer =
        document.getElementById("applicationsContainer");

    const proposalsContainer =
        document.getElementById("proposalsContainer");

    const emptyMessage = document.getElementById("emptyMessage");

    const emptyProposalsMessage =
        document.getElementById("emptyProposalsMessage");

    const invitationsContainer =
        document.getElementById("invitationsContainer");

    const emptyInvitationsMessage =
        document.getElementById("emptyInvitationsMessage");

    // Authentication check
    if (!token) {
        window.location.replace("/login.html");
        return;
    }

    const headers = {
        "Authorization": `${tokenType} ${token}`
    };

    // Verify user role
    try {

        const response = await fetch("/api/users/me", {
            method: "GET",
            headers: headers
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

        if (profile.role !== "FREELANCER") {

            switch (profile.role) {

                case "RECRUITER":
                    window.location.replace("/recruiter-dashboard.html");
                    break;

                case "CLIENT":
                    window.location.replace("/client-dashboard.html");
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

        loadingMessage.textContent =
            "Unable to verify your account. Please refresh the page.";

        return;
    }

    // Load dashboard data
    async function loadFreelancerDashboard() {

        try {

            const [
                applicationsResponse,
                proposalsResponse,
                invitationsResponse
            ] = await Promise.all([

                fetch("/api/applications/my", {
                    method: "GET",
                    headers: headers
                }),

                fetch("/api/project-proposals/my", {
                    method: "GET",
                    headers: headers
                }),

                fetch("/api/freelancer-invitations/received", {
                    method: "GET",
                    headers: headers
                })

            ]);

            if (
                applicationsResponse.status === 401 ||
                proposalsResponse.status === 401 ||
                invitationsResponse.status === 401
            ) {

                localStorage.removeItem("skillconnect_token");
                localStorage.removeItem("skillconnect_token_type");

                window.location.replace("/login.html");
                return;
            }

            if (
                applicationsResponse.status === 403 ||
                proposalsResponse.status === 403 ||
                invitationsResponse.status === 403
            ) {

                throw new Error(
                    "You don't have permission to access this dashboard."
                );
            }

            if (!applicationsResponse.ok) {
                throw new Error("Unable to load your job applications.");
            }

            if (!proposalsResponse.ok) {
                throw new Error("Unable to load your project proposals.");
            }

            if (!invitationsResponse.ok) {
                throw new Error(
                    "Unable to load your invitations and work requests."
                );
            }

            const applications = await applicationsResponse.json();
            const proposals = await proposalsResponse.json();
            const invitations = await invitationsResponse.json();

            updateApplicationStatistics(applications);
            displayApplications(applications);

            updateProposalStatistics(proposals);
            displayProposals(proposals);

            updateInvitationStatistics(invitations);
            displayInvitations(invitations);

            loadingMessage.style.display = "none";
            dashboardContent.style.display = "block";

        } catch (error) {

            console.error("Dashboard loading error:", error);

            loadingMessage.style.display = "none";

            errorMessage.textContent = error.message;
            errorMessage.style.display = "block";

        }
    }

    // =====================================
    // JOB APPLICATIONS
    // =====================================

    function updateApplicationStatistics(applications) {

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
            title.textContent = application.jobTitle || "Untitled Job";

            const date = document.createElement("p");
            date.className = "application-meta";

            date.textContent = application.appliedAt
                ? `Applied on ${new Date(application.appliedAt).toLocaleDateString("en-IN")}`
                : "Application date unavailable";

            const status = createStatusBadge(application.status);

            const coverLetterTitle = document.createElement("p");
            coverLetterTitle.className = "fw-semibold mt-3 mb-2";
            coverLetterTitle.textContent = "Your Cover Letter";

            const coverLetter = document.createElement("div");
            coverLetter.className = "cover-letter";
            coverLetter.textContent =
                application.coverLetter || "No cover letter provided.";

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

    // =====================================
    // PROJECT PROPOSALS
    // =====================================

    function updateProposalStatistics(proposals) {

        const pending = proposals.filter(
            proposal => proposal.status === "PENDING"
        ).length;

        const accepted = proposals.filter(
            proposal => proposal.status === "ACCEPTED"
        ).length;

        const rejected = proposals.filter(
            proposal => proposal.status === "REJECTED"
        ).length;

        document.getElementById("totalProposals").textContent =
            proposals.length;

        document.getElementById("pendingProposals").textContent =
            pending;

        document.getElementById("acceptedProposals").textContent =
            accepted;

        document.getElementById("rejectedProposals").textContent =
            rejected;
    }

    function displayProposals(proposals) {

        proposalsContainer.innerHTML = "";

        if (!proposals || proposals.length === 0) {

            emptyProposalsMessage.style.display = "block";
            return;
        }

        emptyProposalsMessage.style.display = "none";

        proposals.sort(
            (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
        );

        proposals.forEach(proposal => {

            const card = document.createElement("div");
            card.className = "application-item";

            const title = document.createElement("h5");
            title.className = "job-title";
            title.textContent =
                proposal.projectTitle || "Untitled Project";

            const date = document.createElement("p");
            date.className = "application-meta";

            date.textContent = proposal.submittedAt
                ? `Submitted on ${new Date(proposal.submittedAt).toLocaleDateString("en-IN")}`
                : "Submission date unavailable";

            const status = createStatusBadge(proposal.status);

            const budget = document.createElement("p");
            budget.className = "mt-3 mb-2";

            const formattedBudget = proposal.proposedBudget != null
                ? Number(proposal.proposedBudget).toLocaleString("en-IN")
                : "Not specified";

            const budgetLabel = document.createElement("strong");
            budgetLabel.textContent = "Proposed Budget: ";

            const budgetValue = document.createElement("span");
            budgetValue.textContent = `₹${formattedBudget}`;

            budget.append(budgetLabel, budgetValue);

            const coverLetterTitle = document.createElement("p");
            coverLetterTitle.className = "fw-semibold mt-3 mb-2";
            coverLetterTitle.textContent = "Your Proposal";

            const coverLetter = document.createElement("div");
            coverLetter.className = "cover-letter";
            coverLetter.textContent =
                proposal.coverLetter || "No proposal description provided.";

            card.append(
                title,
                date,
                status,
                budget,
                coverLetterTitle,
                coverLetter
            );

            proposalsContainer.appendChild(card);
        });
    }

    // =====================================
    // DIRECT INVITATIONS & WORK REQUESTS
    // =====================================

    function updateInvitationStatistics(invitations) {

        const pending = invitations.filter(
            item => item.status === "PENDING"
        ).length;

        const accepted = invitations.filter(
            item => item.status === "ACCEPTED"
        ).length;

        const rejected = invitations.filter(
            item => item.status === "REJECTED"
        ).length;

        document.getElementById("totalInvitations").textContent =
            invitations.length;

        document.getElementById("pendingInvitations").textContent =
            pending;

        document.getElementById("acceptedInvitations").textContent =
            accepted;

        document.getElementById("rejectedInvitations").textContent =
            rejected;
    }

    function displayInvitations(invitations) {

        invitationsContainer.innerHTML = "";

        if (!invitations || invitations.length === 0) {
            emptyInvitationsMessage.style.display = "block";
            return;
        }

        emptyInvitationsMessage.style.display = "none";

        invitations.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        invitations.forEach(invitation => {

            const card = document.createElement("div");
            card.className = "application-item";

            const title = document.createElement("h5");
            title.className = "job-title";
            title.textContent = invitation.title || "Work Invitation";

            const sender = document.createElement("p");
            sender.className = "application-meta";

            const senderRole =
                invitation.type === "RECRUITER_INVITATION"
                    ? "Recruiter"
                    : "Client";

            sender.textContent =
                `${senderRole}: ${invitation.senderName || "Unknown"} (${invitation.senderEmail || "Email unavailable"})`;

            const date = document.createElement("p");
            date.className = "application-meta";

            date.textContent = invitation.createdAt
                ? `Received on ${new Date(invitation.createdAt).toLocaleDateString("en-IN")}`
                : "Date unavailable";

            const messageHeading = document.createElement("p");
            messageHeading.className = "fw-semibold mt-3 mb-2";
            messageHeading.textContent = "Message";

            const message = document.createElement("div");
            message.className = "cover-letter";
            message.textContent =
                invitation.message || "No message provided.";

            const status = createStatusBadge(invitation.status);

            card.append(
                title,
                sender,
                date,
                status,
                messageHeading,
                message
            );

            // Show buttons only for pending invitations
            if (invitation.status === "PENDING") {

                const actions = document.createElement("div");
                actions.className = "d-flex gap-2 mt-3";

                const acceptButton = document.createElement("button");
                acceptButton.type = "button";
                acceptButton.className = "btn btn-primary btn-sm";
                acceptButton.textContent = "Accept";

                const rejectButton = document.createElement("button");
                rejectButton.type = "button";
                rejectButton.className = "btn btn-outline-danger btn-sm";
                rejectButton.textContent = "Reject";

                acceptButton.addEventListener("click", () => {
                    respondToInvitation(
                        invitation.id,
                        "ACCEPTED",
                        acceptButton,
                        rejectButton
                    );
                });

                rejectButton.addEventListener("click", () => {
                    respondToInvitation(
                        invitation.id,
                        "REJECTED",
                        acceptButton,
                        rejectButton
                    );
                });

                actions.append(acceptButton, rejectButton);
                card.appendChild(actions);
            }

            invitationsContainer.appendChild(card);
        });
    }

    // Accept or reject invitation
    async function respondToInvitation(
        invitationId,
        status,
        acceptButton,
        rejectButton
    ) {

        if (!confirm(
            `Are you sure you want to ${status.toLowerCase()} this invitation?`
        )) {
            return;
        }

        acceptButton.disabled = true;
        rejectButton.disabled = true;

        try {

            const response = await fetch(
                `/api/freelancer-invitations/${invitationId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        ...headers,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: status
                    })
                }
            );

            if (response.status === 401) {

                localStorage.removeItem("skillconnect_token");
                localStorage.removeItem("skillconnect_token_type");

                window.location.replace("/login.html");
                return;
            }

            if (!response.ok) {

                const errorData =
                    await response.json().catch(() => ({}));

                throw new Error(
                    errorData.message ||
                    errorData.error ||
                    `Unable to ${status.toLowerCase()} invitation.`
                );
            }

            // Reload dashboard to update status and statistics
            await loadFreelancerDashboard();

        } catch (error) {

            console.error("Invitation response error:", error);

            alert(error.message);

            acceptButton.disabled = false;
            rejectButton.disabled = false;
        }
    }

    // =====================================
    // COMMON STATUS BADGE
    // =====================================

    function createStatusBadge(statusValue) {

        const status = document.createElement("span");

        const statusClass = {
            PENDING: "status-pending",
            ACCEPTED: "status-accepted",
            REJECTED: "status-rejected"
        };

        const currentStatus = statusValue || "PENDING";

        status.className =
            `status-badge ${statusClass[currentStatus] || ""}`;

        status.textContent = currentStatus;

        return status;
    }

    // Initialize dashboard
    await loadFreelancerDashboard();

})();