const API_BASE_URL = "/api";

const token = localStorage.getItem("skillconnect_token");
const tokenType = localStorage.getItem("skillconnect_token_type") || "Bearer";

let currentPage = 0;
const pageSize = 10;
let totalPages = 0;

let searchKeyword = "";
let selectedRole = "";

let searchTimeout;

// DOM elements
const usersTableBody = document.getElementById("usersTableBody");
const usersMessage = document.getElementById("usersMessage");
const paginationInfo = document.getElementById("paginationInfo");

const searchInput = document.getElementById("searchInput");
const roleFilter = document.getElementById("roleFilter");

const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");

// Authentication check
if (!token) {
    window.location.href = "/login.html";
}

// Escape HTML to safely display user data
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Display messages
function showMessage(message, type) {
    usersMessage.textContent = message;
    usersMessage.className = `alert alert-${type}`;
}

function hideMessage() {
    usersMessage.className = "alert d-none";
}

// Common API request function
async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Authorization": `${tokenType} ${token}`,
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    if (response.status === 401) {
        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");
        window.location.href = "/login.html";
        throw new Error("Session expired. Please log in again.");
    }

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.error ||
            (typeof data === "string" ? data : null) ||
            "Something went wrong."
        );
    }

    return data;
}

// Load users
async function loadUsers() {

    hideMessage();

    usersTableBody.innerHTML = `
        <tr>
            <td colspan="7" class="text-center">
                Loading users...
            </td>
        </tr>
    `;

    try {

        let url;

        if (searchKeyword.trim()) {

            url = `${API_BASE_URL}/admin/users/search?keyword=${encodeURIComponent(searchKeyword)}&page=${currentPage}&size=${pageSize}`;

        } else if (selectedRole) {

            url = `${API_BASE_URL}/admin/users/role/${selectedRole}?page=${currentPage}&size=${pageSize}`;

        } else {

            url = `${API_BASE_URL}/admin/users?page=${currentPage}&size=${pageSize}`;

        }

        const data = await apiRequest(url);

        totalPages = data.totalPages;

        displayUsers(data.content);

        updatePagination(data);

    } catch (error) {

        console.error("Load users error:", error);

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    Failed to load users.
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");
    }
}

// Display users in table
function displayUsers(users) {

    if (!users || users.length === 0) {

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    No users found.
                </td>
            </tr>
        `;

        return;
    }

    usersTableBody.innerHTML = users.map(user => {

        const statusBadge = user.active
            ? '<span class="badge bg-success">Active</span>'
            : '<span class="badge bg-danger">Inactive</span>';

        const actionButton = user.active
            ? `<button class="btn btn-sm btn-warning"
                       onclick="toggleUserStatus(${user.id}, false)">
                   Deactivate
               </button>`
            : `<button class="btn btn-sm btn-success"
                       onclick="toggleUserStatus(${user.id}, true)">
                   Activate
               </button>`;

        const createdAt = user.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "N/A";

        return `
            <tr>
                <td>${user.id}</td>

                <td>${escapeHTML(user.name)}</td>

                <td>${escapeHTML(user.email)}</td>

                <td>
                    <span class="badge bg-primary">
                        ${escapeHTML(user.role)}
                    </span>
                </td>

                <td>${statusBadge}</td>

                <td>${escapeHTML(createdAt)}</td>

                <td>
                    <div class="d-flex flex-wrap gap-1">

                        <button class="btn btn-sm btn-info text-white"
                                onclick="viewUser(${user.id})">
                            View
                        </button>

                        <button class="btn btn-sm btn-secondary"
                                onclick="changeUserRole(${user.id}, '${escapeHTML(user.role)}')">
                            Role
                        </button>

                        ${actionButton}

                    </div>
                </td>
            </tr>
        `;

    }).join("");
}

// Update pagination
function updatePagination(data) {

    const totalElements = data.totalElements;

    const start = totalElements === 0
        ? 0
        : currentPage * pageSize + 1;

    const end = Math.min(
        (currentPage + 1) * pageSize,
        totalElements
    );

    paginationInfo.textContent =
        `Showing ${start}-${end} of ${totalElements} users`;

    prevPageBtn.disabled = currentPage === 0;

    nextPageBtn.disabled =
        data.last || data.totalPages === 0;
}

// Previous page
prevPageBtn.addEventListener("click", function () {

    if (currentPage > 0) {
        currentPage--;
        loadUsers();
    }

});

// Next page
nextPageBtn.addEventListener("click", function () {

    if (currentPage + 1 < totalPages) {
        currentPage++;
        loadUsers();
    }

});

// Search users
searchInput.addEventListener("input", function () {

    clearTimeout(searchTimeout);

    searchTimeout = setTimeout(() => {

        searchKeyword = searchInput.value.trim();
        currentPage = 0;

        loadUsers();

    }, 400);

});

// Filter users by role
roleFilter.addEventListener("change", function () {

    selectedRole = roleFilter.value;
    currentPage = 0;

    loadUsers();

});

// Reset filters
document.getElementById("resetFiltersBtn")
    .addEventListener("click", function () {

        searchInput.value = "";
        roleFilter.value = "";

        searchKeyword = "";
        selectedRole = "";
        currentPage = 0;

        loadUsers();

    });

// View user details
async function viewUser(userId) {

    const modalBody = document.getElementById("userDetailsBody");

    modalBody.textContent = "Loading user details...";

    const modalElement = document.getElementById("userDetailsModal");

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    modal.show();

    try {

        const user = await apiRequest(
            `${API_BASE_URL}/admin/users/${userId}`
        );

        const createdAt = user.createdAt
            ? new Date(user.createdAt).toLocaleString()
            : "N/A";

        modalBody.innerHTML = `
            <p><strong>ID:</strong> ${user.id}</p>
            <p><strong>Name:</strong> ${escapeHTML(user.name)}</p>
            <p><strong>Email:</strong> ${escapeHTML(user.email)}</p>
            <p><strong>Contact:</strong> ${escapeHTML(user.contact || "N/A")}</p>
            <p><strong>Role:</strong> ${escapeHTML(user.role)}</p>
            <p><strong>Status:</strong>
                ${user.active ? "Active" : "Inactive"}
            </p>
            <p><strong>Registered:</strong> ${escapeHTML(createdAt)}</p>
        `;

    } catch (error) {

        modalBody.textContent = error.message;

    }
}

// Change user role
async function changeUserRole(userId, currentRole) {

    const newRole = prompt(
        `Current role: ${currentRole}\n\nEnter new role:\nADMIN, RECRUITER, FREELANCER, CLIENT`,
        currentRole
    );

    if (!newRole) {
        return;
    }

    const role = newRole.trim().toUpperCase();

    const validRoles = [
        "ADMIN",
        "RECRUITER",
        "FREELANCER",
        "CLIENT"
    ];

    if (!validRoles.includes(role)) {
        showMessage("Invalid role selected.", "danger");
        return;
    }

    if (role === currentRole) {
        return;
    }

    if (!confirm(`Change this user's role to ${role}?`)) {
        return;
    }

    try {

        await apiRequest(
            `${API_BASE_URL}/admin/users/${userId}/role`,
            {
                method: "PUT",
                body: JSON.stringify({
                    role: role
                })
            }
        );

        showMessage("User role updated successfully.", "success");

        loadUsers();

    } catch (error) {

        showMessage(error.message, "danger");

    }
}

// Activate or deactivate user
async function toggleUserStatus(userId, activate) {

    const action = activate ? "activate" : "deactivate";

    const confirmed = confirm(
        `Are you sure you want to ${action} this user account?`
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `${API_BASE_URL}/admin/users/${userId}/${action}`,
            {
                method: "PATCH"
            }
        );

        showMessage(
            `User account ${activate ? "activated" : "deactivated"} successfully.`,
            "success"
        );

        loadUsers();

    } catch (error) {

        showMessage(error.message, "danger");

    }
}

// Logout
document.getElementById("logoutBtn")
    .addEventListener("click", function () {

        localStorage.removeItem("skillconnect_token");
        localStorage.removeItem("skillconnect_token_type");

        window.location.href = "/login.html";

    });

// Initialize
if (token) {
    loadUsers();
}