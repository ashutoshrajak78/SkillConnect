const API_BASE_URL = "";

const token = localStorage.getItem("skillconnect_token");
const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

const profileForm = document.getElementById("profileForm");
const messageBox = document.getElementById("messageBox");

let currentProfile = null;

// Check authentication
if (!token) {
    window.location.href = "/login.html";
}

// Display messages
function showMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = `alert alert-${type}`;
    messageBox.style.display = "block";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Handle API errors
async function getErrorMessage(response) {
    try {
        const data = await response.json();
        return data.message || data.error || "Something went wrong.";
    } catch {
        return "Something went wrong. Please try again.";
    }
}

// Format account creation date
function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Populate profile information
function displayProfile(profile) {
    currentProfile = profile;

    document.getElementById("welcomeMessage").textContent =
        `Hello, ${profile.name}! 👋`;

    document.getElementById("profileName").textContent =
        profile.name || "User";

    document.getElementById("profileRole").textContent =
        profile.role || "USER";

    document.getElementById("profileEmail").textContent =
        profile.email || "Not available";

    document.getElementById("createdAt").textContent =
        formatDate(profile.createdAt);

    document.getElementById("sidebarContact").textContent =
        profile.contact || "Not provided";

    document.getElementById("name").value =
        profile.name || "";

    document.getElementById("email").value =
        profile.email || "";

    document.getElementById("contact").value =
        profile.contact || "";

    document.getElementById("bio").value =
        profile.bio || "";

    document.getElementById("skills").value =
        profile.skills || "";

    // Display profile picture if available
    const profileImage = document.getElementById("profileImage");
    const defaultAvatar = document.getElementById("defaultAvatar");

    if (profile.profilePicture) {
        profileImage.src = new URL(
            profile.profilePicture,
            window.location.origin
        ).href;

        profileImage.style.display = "block";
        defaultAvatar.style.display = "none";

        profileImage.onerror = function () {
            profileImage.style.display = "none";
            defaultAvatar.style.display = "block";
        };
    } else {
        profileImage.style.display = "none";
        defaultAvatar.style.display = "block";
    }
}

// Fetch logged-in user's profile
async function loadProfile() {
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
            window.location.href = "/login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const profile = await response.json();

        displayProfile(profile);

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Update profile
if (profileForm) {
    profileForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const saveButton = document.getElementById("saveProfileBtn");

        const updatedProfile = {
            name: document.getElementById("name").value.trim(),
            contact: document.getElementById("contact").value.trim(),
            bio: document.getElementById("bio").value.trim(),
            skills: document.getElementById("skills").value.trim()
        };

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {
            const response = await fetch(`${API_BASE_URL}/api/users/me`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `${tokenType} ${token}`
                },
                body: JSON.stringify(updatedProfile)
            });

            if (response.status === 401) {
                localStorage.removeItem("skillconnect_token");
                localStorage.removeItem("skillconnect_token_type");
                window.location.href = "/login.html";
                return;
            }

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const profile = await response.json();

            displayProfile(profile);

            showMessage("Profile updated successfully!", "success");

        } catch (error) {
            showMessage(error.message, "danger");

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    });
}

// Reset form to saved profile information
profileForm.addEventListener("reset", function (event) {
    event.preventDefault();

    if (currentProfile) {
        displayProfile(currentProfile);
    }
});

// Load profile when page opens
if (token) {
    loadProfile();
}