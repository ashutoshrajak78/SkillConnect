window.API_BASE_URL = "";

document.addEventListener("DOMContentLoaded", async function () {

    const token = localStorage.getItem("skillconnect_token");
    const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

    const guestNavActions = document.getElementById("guestNavActions");
    const userNavActions = document.getElementById("userNavActions");

    const dashboardNavItem = document.getElementById("dashboardNavItem");
    const dashboardNavLink = document.getElementById("dashboardNavLink");

    const profileNavItem = document.getElementById("profileNavItem");
    const navUserName = document.getElementById("navUserName");
    const logoutBtn = document.getElementById("logoutBtn");

    // Show guest navigation.
    function showGuestNavigation() {
        if (guestNavActions) {
            guestNavActions.style.setProperty("display", "flex", "important");
        }

        if (userNavActions) {
            userNavActions.style.setProperty("display", "none", "important");
        }
    }

    // Show authenticated navigation.
    function showUserNavigation() {
        if (guestNavActions) {
            guestNavActions.style.setProperty("display", "none", "important");
        }

        if (userNavActions) {
            userNavActions.style.setProperty("display", "flex", "important");
        }
    }

    // No token: show Login and Register.
    if (!token) {
        showGuestNavigation();
        return;
    }

    try {

        const response = await fetch(`${window.API_BASE_URL}/api/users/me`, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`
            }
        });

        // Expired or invalid token.
        if (response.status === 401) {

            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            showGuestNavigation();
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load user information.");
        }

        const profile = await response.json();

        // Display authenticated navigation.
        showUserNavigation();

        // Display user's name.
        if (navUserName) {
            navUserName.textContent = `Hello, ${profile.name}!`;
        }

        // Show My Profile.
        if (profileNavItem) {
            profileNavItem.style.display = "block";
        }

        // Configure role-specific dashboard.
        if (dashboardNavItem && dashboardNavLink) {

            switch (profile.role) {

                case "FREELANCER":
                    dashboardNavLink.href = "/freelancer-dashboard.html";
                    dashboardNavItem.style.display = "block";
                    break;

                case "RECRUITER":
                    dashboardNavLink.href = "/recruiter-dashboard.html";
                    dashboardNavItem.style.display = "block";
                    break;

                case "ADMIN":
                    dashboardNavLink.href = "/admin-dashboard.html";
                    dashboardNavItem.style.display = "block";
                    break;

                default:
                    dashboardNavItem.style.display = "none";
            }
        }

    } catch (error) {

        console.error("Navigation error:", error);
        showGuestNavigation();

        return;
    }

    // Logout functionality.
    if (logoutBtn) {

        logoutBtn.addEventListener("click", function () {

            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");

            window.location.href = "/";
        });
    }

});