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
                throw new Error(data.message || data.error || "Invalid email or password.");
            }

            if (!data.token) {
                throw new Error("Login response did not contain an authentication token.");
            }

            // Store JWT for future authenticated API requests.
            localStorage.setItem("skillconnect_token", data.token);
            localStorage.setItem("skillconnect_token_type", data.tokenType || "Bearer");

            // Redirect after successful login.
            window.location.href = "/";

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.style.display = "block";
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });
}