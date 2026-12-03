(function () {

    const API_BASE_URL = "";

    document.addEventListener("DOMContentLoaded", async function () {

        const token = localStorage.getItem("skillconnect_token");

        if (!token) {
            return;
        }

        const tokenType =
            localStorage.getItem("skillconnect_token_type") || "Bearer";

        try {

            const response = await fetch(`${API_BASE_URL}/api/users/me`, {
                method: "GET",
                headers: {
                    "Authorization": `${tokenType} ${token}`
                }
            });

            if (response.status === 401) {
                localStorage.removeItem("skillconnect_token");
                localStorage.removeItem("skillconnect_token_type");
                return;
            }

            if (!response.ok) {
                console.error("Unable to verify authenticated user.");
                return;
            }

            const profile = await response.json();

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
                    console.error("Unknown user role.");
            }

        } catch (error) {
            console.error("Authentication redirect error:", error);
        }

    });

})();