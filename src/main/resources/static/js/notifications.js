const token = localStorage.getItem("skillconnect_token");

const notificationsContainer = document.getElementById("notificationsContainer");
const totalNotifications = document.getElementById("totalNotifications");
const unreadNotifications = document.getElementById("unreadNotifications");
const navbarUnreadCount = document.getElementById("navbarUnreadCount");
const notificationFilter = document.getElementById("notificationFilter");
const markAllReadBtn = document.getElementById("markAllReadBtn");
const messageBox = document.getElementById("messageBox");
const dashboardLink = document.getElementById("dashboardLink");

let allNotifications = [];

let currentUser = null;

if (!token) {
    window.location.href = "/login.html";
}

function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}

function showMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = `alert alert-${type}`;
}

function hideMessage() {
    messageBox.classList.add("d-none");
}

function formatDate(dateString) {
    if (!dateString) {
        return "Unknown date";
    }

    return new Date(dateString).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getNotificationIcon(type) {
    const icons = {
        NEW_APPLICATION: "bi-file-earmark-text",
        APPLICATION_ACCEPTED: "bi-check-circle-fill",
        APPLICATION_REJECTED: "bi-x-circle-fill",
        JOB_APPROVED: "bi-patch-check-fill",
        JOB_REJECTED: "bi-exclamation-circle-fill",
        NEW_PROJECT_PROPOSAL: "bi-briefcase-fill",
        PROJECT_PROPOSAL_ACCEPTED: "bi-check-circle-fill",
        PROJECT_PROPOSAL_REJECTED: "bi-x-circle-fill",
        NEW_FREELANCER_INVITATION: "bi-envelope-fill",
        FREELANCER_INVITATION_ACCEPTED: "bi-person-check-fill",
        FREELANCER_INVITATION_REJECTED: "bi-person-x-fill",
        NEW_WORK_REQUEST: "bi-handshake-fill"
    };

    return icons[type] || "bi-bell-fill";
}

function getNotificationLabel(type) {
    const labels = {
        NEW_APPLICATION: "New Application",
        APPLICATION_ACCEPTED: "Application Accepted",
        APPLICATION_REJECTED: "Application Rejected",
        JOB_APPROVED: "Job Approved",
        JOB_REJECTED: "Job Rejected",
        NEW_PROJECT_PROPOSAL: "New Project Proposal",
        PROJECT_PROPOSAL_ACCEPTED: "Proposal Accepted",
        PROJECT_PROPOSAL_REJECTED: "Proposal Rejected",
        NEW_FREELANCER_INVITATION: "Freelancer Invitation",
        FREELANCER_INVITATION_ACCEPTED: "Invitation Accepted",
        FREELANCER_INVITATION_REJECTED: "Invitation Rejected",
        NEW_WORK_REQUEST: "New Work Request"
    };

    return labels[type] || "Notification";
}

async function loadCurrentUser() {
    const response = await fetch("/api/users/me", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error("Unable to verify your account.");
    }

    currentUser = await response.json();

    const dashboardPages = {
        FREELANCER: "/freelancer-dashboard.html",
        RECRUITER: "/recruiter-dashboard.html",
        CLIENT: "/client-dashboard.html",
        ADMIN: "/admin-dashboard.html"
    };

    dashboardLink.href = dashboardPages[currentUser.role] || "/";
}

async function loadNotifications() {
    hideMessage();

    notificationsContainer.innerHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-danger" role="status"></div>
            <p class="text-secondary mt-2">Loading notifications...</p>
        </div>
    `;

    try {
        const response = await fetch("/api/notifications", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to load notifications.");
        }

        allNotifications = await response.json();

        updateNotificationStats();
        renderNotifications();

    } catch (error) {
        notificationsContainer.innerHTML = "";
        showMessage(error.message, "danger");
    }
}

function updateNotificationStats() {
    const unreadCount = allNotifications.filter(
        notification => !notification.read
    ).length;

    totalNotifications.textContent = allNotifications.length;
    unreadNotifications.textContent = unreadCount;

    if (unreadCount > 0) {
        navbarUnreadCount.textContent = unreadCount;
        navbarUnreadCount.classList.remove("d-none");
    } else {
        navbarUnreadCount.classList.add("d-none");
    }

    markAllReadBtn.disabled = unreadCount === 0;
}

function renderNotifications() {
    const filter = notificationFilter.value;

    let filteredNotifications = [...allNotifications];

    if (filter === "UNREAD") {
        filteredNotifications = filteredNotifications.filter(
            notification => !notification.read
        );
    } else if (filter === "READ") {
        filteredNotifications = filteredNotifications.filter(
            notification => notification.read
        );
    }

    if (filteredNotifications.length === 0) {
        notificationsContainer.innerHTML = `
            <div class="card text-center py-5">
                <div class="card-body">
                    <i class="bi bi-bell-slash fs-1 text-secondary"></i>
                    <h5 class="mt-3">No notifications found</h5>
                    <p class="text-secondary mb-0">
                        You're all caught up!
                    </p>
                </div>
            </div>
        `;
        return;
    }

    notificationsContainer.innerHTML = filteredNotifications.map(notification => `
        <div class="card mb-3 notification-card
            ${notification.read ? "notification-read" : "notification-unread"}">

            <div class="card-body d-flex flex-wrap align-items-start gap-3">

                <div class="notification-icon">
                    <i class="bi ${getNotificationIcon(notification.type)}"></i>
                </div>

                <div class="flex-grow-1">

                    <div class="d-flex flex-wrap align-items-center gap-2 mb-2">

                        <span class="badge bg-secondary">
                            ${escapeHTML(getNotificationLabel(notification.type))}
                        </span>

                        ${notification.read
                            ? `<span class="badge bg-dark border">Read</span>`
                            : `<span class="badge bg-danger">Unread</span>`
                        }

                    </div>

                    <p class="mb-2">
                        ${escapeHTML(notification.message)}
                    </p>

                    <small class="text-secondary">
                        <i class="bi bi-clock me-1"></i>
                        ${escapeHTML(formatDate(notification.createdAt))}
                    </small>

                </div>

                ${!notification.read ? `
                    <button class="btn btn-outline-danger btn-sm mark-read-btn"
                            data-id="${notification.id}">
                        <i class="bi bi-check2 me-1"></i>
                        Mark as Read
                    </button>
                ` : ""}

            </div>
        </div>
    `).join("");

    document.querySelectorAll(".mark-read-btn").forEach(button => {
        button.addEventListener("click", () => {
            markAsRead(button.dataset.id);
        });
    });
}

async function markAsRead(notificationId) {
    try {
        const response = await fetch(
            `/api/notifications/${notificationId}/read`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to mark notification as read.");
        }

        const updatedNotification = await response.json();

        const index = allNotifications.findIndex(
            notification => notification.id === updatedNotification.id
        );

        if (index !== -1) {
            allNotifications[index] = updatedNotification;
        }

        updateNotificationStats();
        renderNotifications();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

async function markAllAsRead() {
    try {
        markAllReadBtn.disabled = true;

        const response = await fetch("/api/notifications/read-all", {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to mark all notifications as read.");
        }

        allNotifications = allNotifications.map(notification => ({
            ...notification,
            read: true
        }));

        updateNotificationStats();
        renderNotifications();

        showMessage("All notifications marked as read.", "success");

    } catch (error) {
        showMessage(error.message, "danger");
        markAllReadBtn.disabled = false;
    }
}

notificationFilter.addEventListener("change", renderNotifications);

markAllReadBtn.addEventListener("click", markAllAsRead);

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");

    window.location.href = "/login.html";
});

async function initializeNotifications() {
    try {
        await loadCurrentUser();
        await loadNotifications();
    } catch (error) {
        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");

        window.location.href = "/login.html";
    }
}

initializeNotifications();