const token = localStorage.getItem("skillconnect_token");

const params = new URLSearchParams(window.location.search);
const freelancerId = params.get("id");

const profileContainer = document.getElementById("profileContainer");
const messageBox = document.getElementById("messageBox");

const viewResumeBtn = document.getElementById("viewResumeBtn");
const noResumeMessage = document.getElementById("noResumeMessage");

const invitationSection = document.getElementById("invitationSection");
const openInvitationBtn = document.getElementById("openInvitationBtn");
const invitationForm = document.getElementById("invitationForm");

const invitationModalElement =
    document.getElementById("invitationModal");

const invitationModal =
    new bootstrap.Modal(invitationModalElement);

const sendInvitationBtn =
    document.getElementById("sendInvitationBtn");

let currentUser = null;

function showMessage(message, type = "danger") {
    messageBox.textContent = message;
    messageBox.className = `alert alert-${type}`;
}

function showInvitationMessage(message, type = "danger") {

    const box = document.getElementById("invitationMessageBox");

    box.textContent = message;
    box.className = `alert alert-${type}`;
}

function getDashboardPath(role) {
    return role === "CLIENT"
        ? "/client-dashboard.html"
        : "/recruiter-dashboard.html";
}

async function initializePage() {

    if (!token) {
        window.location.href = "/login.html";
        return;
    }

    if (!freelancerId || !/^\d+$/.test(freelancerId)) {
        showMessage("Invalid freelancer ID.");
        return;
    }

    try {

        const userResponse = await fetch("/api/users/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!userResponse.ok) {
            throw new Error("Unable to verify your account.");
        }

        currentUser = await userResponse.json();

        if (!["RECRUITER", "CLIENT"].includes(currentUser.role)) {
            window.location.href = "/login.html";
            return;
        }

        document.getElementById("dashboardLink").href =
            getDashboardPath(currentUser.role);

        // Update invitation button according to role
        if (currentUser.role === "RECRUITER") {

            openInvitationBtn.textContent = "Invite to Work";

            document.getElementById("invitationModalLabel").textContent =
                "Invite Freelancer to Work";

            sendInvitationBtn.textContent = "Send Invitation";

        } else {

            openInvitationBtn.textContent = "Send Work Request";

            document.getElementById("invitationModalLabel").textContent =
                "Send Work Request";

            sendInvitationBtn.textContent = "Send Work Request";
        }

        const response = await fetch(`/api/users/${freelancerId}`);

        if (!response.ok) {
            throw new Error("Unable to load freelancer profile.");
        }

        const freelancer = await response.json();

        document.getElementById("freelancerName").textContent =
            freelancer.name || "Freelancer";

        document.getElementById("freelancerBio").textContent =
            freelancer.bio || "No bio available.";

        document.getElementById("freelancerSkills").textContent =
            freelancer.skills || "Not specified.";

        if (freelancer.profilePicture) {
            document.getElementById("profilePicture").src =
                freelancer.profilePicture;
        }

        if (freelancer.hasResume) {
            viewResumeBtn.classList.remove("d-none");
        } else {
            noResumeMessage.classList.remove("d-none");
        }

        invitationSection.classList.remove("d-none");

        profileContainer.classList.remove("d-none");

    } catch (error) {
        showMessage(error.message);
    }
}

// Open invitation form
openInvitationBtn.addEventListener("click", () => {

    invitationForm.reset();

    document.getElementById("invitationMessageBox")
        .className = "alert d-none";

    invitationModal.show();
});

// Submit invitation
invitationForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = document.getElementById("invitationTitle")
        .value.trim();

    const message = document.getElementById("invitationMessage")
        .value.trim();

    if (!title || !message) {
        showInvitationMessage("Please fill in all fields.");
        return;
    }

    const payload = {
        title: title,
        message: message
    };

    try {

        sendInvitationBtn.disabled = true;
        sendInvitationBtn.textContent = "Sending...";

        const response = await fetch(
            `/api/freelancer-invitations/${freelancerId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            }
        );

        if (!response.ok) {

            const errorData = await response.json().catch(() => ({}));

            throw new Error(
                errorData.message ||
                errorData.error ||
                "Unable to send invitation."
            );
        }

        invitationModal.hide();

        showMessage(
            currentUser.role === "RECRUITER"
                ? "Work invitation sent successfully!"
                : "Work request sent successfully!",
            "success"
        );

    } catch (error) {

        showInvitationMessage(error.message);

    } finally {

        sendInvitationBtn.disabled = false;

        sendInvitationBtn.textContent =
            currentUser.role === "RECRUITER"
                ? "Send Invitation"
                : "Send Work Request";
    }
});

// View freelancer resume
viewResumeBtn.addEventListener("click", async () => {

    try {

        const response = await fetch(
            `/api/users/${freelancerId}/resume`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to open freelancer resume.");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        window.open(url, "_blank");

        setTimeout(() => URL.revokeObjectURL(url), 60000);

    } catch (error) {
        showMessage(error.message);
    }
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");

    window.location.href = "/login.html";
});

initializePage();