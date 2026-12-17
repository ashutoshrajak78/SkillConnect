const API_BASE_URL = "";

const token = localStorage.getItem("skillconnect_token");
const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

const profileForm = document.getElementById("profileForm");
const messageBox = document.getElementById("messageBox");

let currentProfile = null;
let hasResume = false;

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

// Common authorization headers
function getAuthHeaders() {
    return {
        "Authorization": `${tokenType} ${token}`
    };
}

// Handle unauthorized responses
function handleUnauthorized() {
    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");

    window.location.href = "/login.html";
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

    // Display profile picture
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

    // Resume management is only available to freelancers
    const resumeSection = document.getElementById("resumeSection");

    if (profile.role === "FREELANCER") {
        resumeSection.style.display = "block";
        loadResumeStatus();
    } else {
        resumeSection.style.display = "none";
    }
}

// Fetch logged-in user's profile
async function loadProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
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
                    ...getAuthHeaders(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedProfile)
            });

            if (response.status === 401) {
                handleUnauthorized();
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
            saveButton.innerHTML =
                '<i class="bi bi-check-circle me-2"></i>Save Changes';
        }
    });

    // Reset form to saved profile information
    profileForm.addEventListener("reset", function (event) {
        event.preventDefault();

        if (currentProfile) {
            displayProfile(currentProfile);
        }
    });
}

// ===============================
// RESUME MANAGEMENT
// ===============================

const resumeFileInput = document.getElementById("resumeFile");
const uploadResumeBtn = document.getElementById("uploadResumeBtn");
const viewResumeBtn = document.getElementById("viewResumeBtn");
const deleteResumeBtn = document.getElementById("deleteResumeBtn");
const resumeStatus = document.getElementById("resumeStatus");

// Load resume status
async function loadResumeStatus() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/users/me/resume`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (response.ok) {
            hasResume = true;

            resumeStatus.textContent =
                "Your resume is uploaded successfully.";

            resumeStatus.className = "alert alert-success";

            viewResumeBtn.style.display = "inline-block";
            deleteResumeBtn.style.display = "inline-block";

            uploadResumeBtn.innerHTML =
                '<i class="bi bi-arrow-repeat me-2"></i>Replace Resume';

        } else if (response.status === 404) {
            hasResume = false;

            resumeStatus.textContent =
                "You have not uploaded a resume yet.";

            resumeStatus.className = "alert alert-warning";

            viewResumeBtn.style.display = "none";
            deleteResumeBtn.style.display = "none";

            uploadResumeBtn.innerHTML =
                '<i class="bi bi-cloud-upload me-2"></i>Upload Resume';

        } else {
            throw new Error(await getErrorMessage(response));
        }

    } catch (error) {
        resumeStatus.textContent =
            "Unable to check resume status. Please try again.";

        resumeStatus.className = "alert alert-danger";

        console.error("Resume status error:", error);
    }
}

// Upload or replace resume
if (uploadResumeBtn) {
    uploadResumeBtn.addEventListener("click", async function () {

        const file = resumeFileInput.files[0];

        if (!file) {
            showMessage("Please select a PDF file first.", "warning");
            return;
        }

        if (!file.name.toLowerCase().endsWith(".pdf") ||
            file.type !== "application/pdf") {

            showMessage("Only PDF files are allowed.", "danger");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("Resume size must not exceed 5 MB.", "danger");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        uploadResumeBtn.disabled = true;
        uploadResumeBtn.textContent = "Uploading...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/users/me/resume`,
                {
                    method: "POST",
                    headers: getAuthHeaders(),
                    body: formData
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            resumeFileInput.value = "";

            showMessage(
                hasResume
                    ? "Resume replaced successfully!"
                    : "Resume uploaded successfully!",
                "success"
            );

            await loadResumeStatus();

        } catch (error) {
            showMessage(error.message, "danger");

        } finally {
            uploadResumeBtn.disabled = false;
        }
    });
}

// View resume
if (viewResumeBtn) {
    viewResumeBtn.addEventListener("click", async function () {

        viewResumeBtn.disabled = true;
        viewResumeBtn.textContent = "Opening...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/users/me/resume`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            const blob = await response.blob();
            const fileURL = URL.createObjectURL(blob);

            const newWindow = window.open(fileURL, "_blank");

            if (!newWindow) {
                URL.revokeObjectURL(fileURL);
                showMessage(
                    "Please allow pop-ups to view your resume.",
                    "warning"
                );
                return;
            }

            setTimeout(() => URL.revokeObjectURL(fileURL), 60000);

        } catch (error) {
            showMessage(error.message, "danger");

        } finally {
            viewResumeBtn.disabled = false;
            viewResumeBtn.innerHTML =
                '<i class="bi bi-eye me-2"></i>View Resume';
        }
    });
}

// Delete resume
if (deleteResumeBtn) {
    deleteResumeBtn.addEventListener("click", async function () {

        const confirmed = confirm(
            "Are you sure you want to delete your resume?"
        );

        if (!confirmed) return;

        deleteResumeBtn.disabled = true;
        deleteResumeBtn.textContent = "Deleting...";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/users/me/resume`,
                {
                    method: "DELETE",
                    headers: getAuthHeaders()
                }
            );

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }

            resumeFileInput.value = "";

            showMessage("Resume deleted successfully.", "success");

            await loadResumeStatus();

        } catch (error) {
            showMessage(error.message, "danger");

        } finally {
            deleteResumeBtn.disabled = false;
            deleteResumeBtn.innerHTML =
                '<i class="bi bi-trash me-2"></i>Delete Resume';
        }
    });
}

// Load profile when page opens
if (token) {
    loadProfile();
}