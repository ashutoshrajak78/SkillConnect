(async function () {

    const API_BASE_URL = "/api";

    const token = localStorage.getItem("skillconnect_token");
    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    const dashboardMessage = document.getElementById("dashboardMessage");

    // Check authentication.
    if (!token) {
        window.location.replace("/login.html");
        return;
    }

    // Verify the user's role.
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

        if (profile.role !== "ADMIN") {

            switch (profile.role) {

                case "FREELANCER":
                    window.location.replace("/freelancer-dashboard.html");
                    break;

                case "RECRUITER":
                    window.location.replace("/recruiter-dashboard.html");
                    break;

                default:
                    window.location.replace("/");
            }

            return;
        }

    } catch (error) {

        console.error("Role verification failed:", error);

        showMessage(
            "Unable to verify your account. Please refresh the page.",
            "danger"
        );

        return;
    }

// Display messages
function showMessage(message, type) {
    dashboardMessage.textContent = message;
    dashboardMessage.className = `alert alert-${type}`;
}

// Load dashboard statistics
async function loadDashboard() {

    try {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401) {
            showMessage("Session expired. Please log in again.", "danger");
            return;
        }

        if (response.status === 403) {
            showMessage("Access denied. Only administrators can access this dashboard.", "danger");
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load dashboard statistics.");
        }

        const data = await response.json();

        // User statistics
        document.getElementById("totalUsers").textContent = data.totalUsers;
        document.getElementById("totalAdmins").textContent = data.totalAdmins;
        document.getElementById("totalRecruiters").textContent = data.totalRecruiters;
        document.getElementById("totalFreelancers").textContent = data.totalFreelancers;
        document.getElementById("totalClients").textContent = data.totalClients;

        // Platform statistics
        document.getElementById("totalJobs").textContent = data.totalJobs;
        document.getElementById("totalApplications").textContent = data.totalApplications;

        // Application statistics
        document.getElementById("pendingApplications").textContent = data.pendingApplications;
        document.getElementById("acceptedApplications").textContent = data.acceptedApplications;
        document.getElementById("rejectedApplications").textContent = data.rejectedApplications;

    } catch (error) {
        console.error("Dashboard error:", error);
        showMessage(error.message || "Something went wrong.", "danger");
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {

    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");

    window.location.href = "/login.html";
});

// Initialize dashboard
if (token) {
    loadDashboard();
}
})();