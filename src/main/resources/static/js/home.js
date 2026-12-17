window.API_BASE_URL = "";

document.addEventListener("DOMContentLoaded", async function () {

    const token = localStorage.getItem("skillconnect_token");
    const tokenType =
        localStorage.getItem("skillconnect_token_type") || "Bearer";

    const guestNavActions = document.getElementById("guestNavActions");
    const userNavActions = document.getElementById("userNavActions");

    const dashboardNavItem = document.getElementById("dashboardNavItem");
    const dashboardNavLink = document.getElementById("dashboardNavLink");

    const profileNavItem = document.getElementById("profileNavItem");
    const navUserName = document.getElementById("navUserName");
    const logoutBtn = document.getElementById("logoutBtn");

    let currentUser = null;

    function showGuestNavigation() {
        if (guestNavActions) {
            guestNavActions.style.setProperty("display", "flex", "important");
        }

        if (userNavActions) {
            userNavActions.style.setProperty("display", "none", "important");
        }

        if (dashboardNavItem) {
            dashboardNavItem.style.display = "none";
        }

        if (profileNavItem) {
            profileNavItem.style.display = "none";
        }
    }

    function showUserNavigation() {
        if (guestNavActions) {
            guestNavActions.style.setProperty("display", "none", "important");
        }

        if (userNavActions) {
            userNavActions.style.setProperty("display", "flex", "important");
        }
    }

    function getDashboardUrl(role) {
        switch (role) {
            case "FREELANCER":
                return "/freelancer-dashboard.html";

            case "RECRUITER":
                return "/recruiter-dashboard.html";

            case "CLIENT":
                return "/client-dashboard.html";

            case "ADMIN":
                return "/admin-dashboard.html";

            default:
                return "/";
        }
    }

    function logout() {
        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");
        window.location.href = "/";
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", logout);
    }

    // Load authenticated user
    if (!token) {
        showGuestNavigation();
        setupOpportunityLinks();
        return;
    }

    try {
        const response = await fetch(`${window.API_BASE_URL}/api/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            showGuestNavigation();
            setupOpportunityLinks();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load user information.");
        }

        currentUser = await response.json();

        showUserNavigation();

        if (navUserName) {
            navUserName.textContent = `Hello, ${currentUser.name}!`;
        }

        if (profileNavItem) {
            profileNavItem.style.display = "block";
        }

        if (dashboardNavItem && dashboardNavLink) {
            dashboardNavLink.href = getDashboardUrl(currentUser.role);
            dashboardNavItem.style.display = "block";
        }

    } catch (error) {
        console.error("Navigation error:", error);

        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");

        currentUser = null;
        showGuestNavigation();
    }

    setupOpportunityLinks();

    // Configure homepage links according to the logged-in role
    function setupOpportunityLinks() {

        const freelancerLink =
            document.getElementById("freelancerOpportunityLink");

        const recruiterLink =
            document.getElementById("recruiterOpportunityLink");

        const clientLink =
            document.getElementById("clientOpportunityLink");

        if (freelancerLink) {
            freelancerLink.href = "/jobs.html";
        }

        if (recruiterLink) {
            recruiterLink.href =
                currentUser?.role === "RECRUITER"
                    ? "/recruiter-dashboard.html"
                    : "/register.html?role=RECRUITER";
        }

        if (clientLink) {
            clientLink.href =
                currentUser?.role === "CLIENT"
                    ? "/client-dashboard.html"
                    : "/register.html?role=CLIENT";
        }

        // Update hero buttons
        const hireTalentLink =
            document.getElementById("hireTalentLink");

        if (hireTalentLink) {
            hireTalentLink.href =
                currentUser?.role === "RECRUITER"
                    ? "/recruiter-dashboard.html"
                    : "/register.html?role=RECRUITER";
        }
    }

});