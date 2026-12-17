const token = localStorage.getItem("skillconnect_token");

const container = document.getElementById("freelancersContainer");
const searchInput = document.getElementById("freelancerSearch");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const messageBox = document.getElementById("messageBox");
const freelancerCount = document.getElementById("freelancerCount");

let searchTimeout;

function showMessage(message, type = "info") {
    messageBox.textContent = message;
    messageBox.className = `alert alert-${type}`;
}

function hideMessage() {
    messageBox.className = "alert d-none";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getDashboardPath(role) {
    const paths = {
        RECRUITER: "/recruiter-dashboard.html",
        CLIENT: "/client-dashboard.html"
    };

    return paths[role] || "/index.html";
}

async function initializePage() {

    if (!token) {
        window.location.href = "/login.html";
        return;
    }

    try {
        const response = await fetch("/api/users/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to verify your account.");
        }

        const user = await response.json();

        if (!["RECRUITER", "CLIENT"].includes(user.role)) {
            showMessage(
                "Only recruiters and clients can browse freelancers.",
                "warning"
            );
            container.innerHTML = "";
            setTimeout(() => {
                window.location.href = getDashboardPath(user.role);
            }, 1800);
            return;
        }

        document.getElementById("dashboardLink").href =
            getDashboardPath(user.role);

        await loadFreelancers();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

async function loadFreelancers(search = "") {

    container.innerHTML = "";
    showMessage("Loading freelancers...");

    try {
        const response = await fetch(
            `/api/users/freelancers?search=${encodeURIComponent(search)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (response.status === 401) {
            localStorage.removeItem("skillconnect_token");
            localStorage.removeItem("skillconnect_token_type");
            window.location.href = "/login.html";
            return;
        }

        if (response.status === 403) {
            throw new Error("You are not authorized to browse freelancers.");
        }

        if (!response.ok) {
            throw new Error("Failed to load freelancers.");
        }

        const freelancers = await response.json();

        hideMessage();

        freelancerCount.textContent =
            `${freelancers.length} freelancer${freelancers.length === 1 ? "" : "s"}`;

        if (freelancers.length === 0) {
            showMessage("No freelancers found.", "info");
            return;
        }

        freelancers.forEach(freelancer => {

            const image = freelancer.profilePicture
                ? escapeHTML(freelancer.profilePicture)
                : "https://placehold.co/120x120?text=Profile";

            const card = document.createElement("div");
            card.className = "col-md-6 col-lg-4";

            card.innerHTML = `
                <div class="card h-100 p-3 shadow-sm">

                    <div class="d-flex align-items-center mb-3">

                        <img src="${image}"
                             alt="Profile picture"
                             class="rounded-circle me-3"
                             style="width:75px;height:75px;object-fit:cover;"
                             onerror="this.src='https://placehold.co/120x120?text=Profile'">

                        <div>
                            <h5 class="mb-1">${escapeHTML(freelancer.name)}</h5>
                            <span class="badge bg-success">Freelancer</span>
                        </div>

                    </div>

                    <p class="mb-2">
                        ${escapeHTML(freelancer.bio || "No bio available.")}
                    </p>

                    <p class="mb-3">
                        <strong>Skills:</strong>
                        ${escapeHTML(freelancer.skills || "Not specified")}
                    </p>

                    <div class="mt-auto">

                        <p class="small text-secondary">
                            ${freelancer.hasResume ? "Resume available" : "No resume uploaded"}
                        </p>

                        <a href="/freelancer-profile.html?id=${encodeURIComponent(freelancer.id)}"
                           class="btn btn-danger w-100">
                            View Profile
                        </a>

                    </div>

                </div>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        freelancerCount.textContent = "0 freelancers";
        showMessage(error.message, "danger");
    }
}

searchBtn.addEventListener("click", () => {
    loadFreelancers(searchInput.value.trim());
});

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(() => {
        loadFreelancers(searchInput.value.trim());
    }, 400);
});

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        clearTimeout(searchTimeout);
        loadFreelancers(searchInput.value.trim());
    }
});

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    loadFreelancers();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("skillconnect_token");
    localStorage.removeItem("skillconnect_token_type");
    window.location.href = "/login.html";
});

initializePage();