const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const contact = document.getElementById("contact").value.trim();
        const password = document.getElementById("password").value;
        const role = document.getElementById("role").value;

        const errorMessage = document.getElementById("errorMessage");
        const successMessage = document.getElementById("successMessage");
        const registerButton = registerForm.querySelector("button[type='submit']");

        errorMessage.style.display = "none";
        successMessage.style.display = "none";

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

            const data = await response.json();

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

            setTimeout(() => {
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
}