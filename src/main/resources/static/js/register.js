document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");
    const roleSelect = document.getElementById("role");

    // Automatically select role from URL
    const urlParams = new URLSearchParams(window.location.search);
    const requestedRole = urlParams.get("role");

    const allowedRoles = ["FREELANCER", "RECRUITER", "CLIENT"];

    if (
        roleSelect &&
        requestedRole &&
        allowedRoles.includes(requestedRole.toUpperCase())
    ) {
        roleSelect.value = requestedRole.toUpperCase();
    }

    if (!registerForm) {
        return;
    }

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const contact = document.getElementById("contact").value.trim();
        const password = document.getElementById("password").value;
        const role = roleSelect.value;

        const errorMessage = document.getElementById("errorMessage");
        const successMessage = document.getElementById("successMessage");
        const registerButton =
            registerForm.querySelector("button[type='submit']");

        errorMessage.style.display = "none";
        successMessage.style.display = "none";

        if (!allowedRoles.includes(role)) {
            errorMessage.textContent = "Please select a valid account type.";
            errorMessage.style.display = "block";
            return;
        }

        registerButton.disabled = true;
        registerButton.textContent = "Creating Account...";

        try {

            const response = await fetch("/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    contact: contact,
                    password: password,
                    role: role
                })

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
                    "Registration failed. Please try again."
                );
            }

            successMessage.textContent =
                "Account created successfully! Redirecting to login...";

            successMessage.style.display = "block";

            registerForm.reset();

            setTimeout(function () {
                window.location.href = "/login.html";
            }, 1800);

        } catch (error) {

            errorMessage.textContent = error.message;
            errorMessage.style.display = "block";

        } finally {

            registerButton.disabled = false;
            registerButton.textContent = "Create Account";

        }

    });

});