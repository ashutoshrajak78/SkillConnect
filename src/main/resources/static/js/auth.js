const API_BASE_URL = "";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const errorMessage = document.getElementById("errorMessage");
        const loginButton = loginForm.querySelector("button[type='submit']");

        errorMessage.style.display = "none";
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {
            // Step 1: Authenticate user
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Invalid email or password."
                );
            }

            if (!data.token) {
                throw new Error("Login response did not contain an authentication token.");
            }

            // Step 2: Store JWT
            const tokenType = data.tokenType || "Bearer";

            localStorage.setItem("skillconnect_token", data.token);
            localStorage.setItem("skillconnect_token_type", tokenType);

            // Step 3: Fetch logged-in user's profile
            const profileResponse = await fetch(`${API_BASE_URL}/api/users/me`, {
                method: "GET",
                headers: {
                    "Authorization": `${tokenType} ${data.token}`
                }
            });

            if (!profileResponse.ok) {
                localStorage.removeItem("skillconnect_token");
                localStorage.removeItem("skillconnect_token_type");

                throw new Error("Unable to retrieve your account details. Please try again.");
            }

            const profile = await profileResponse.json();

            // Step 4: Redirect according to user role
            switch (profile.role) {

                case "FREELANCER":
                    window.location.href = "/freelancer-dashboard.html";
                    break;

                case "RECRUITER":
                    window.location.href = "/recruiter-dashboard.html";
                    break;

                case "ADMIN":
                    window.location.href = "/admin-dashboard.html";
                    break;

                default:
                    window.location.href = "/";
            }

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.style.display = "block";

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });
}