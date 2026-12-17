document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("skillconnect_token");

    const badge = document.getElementById("notificationBadge");

    if (!token || !badge) {
        return;
    }

    try {
        const response = await fetch("/api/notifications/unread/count", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            return;
        }

        const count = await response.json();

        if (count > 0) {
            badge.textContent = count > 99 ? "99+" : count;
            badge.classList.remove("d-none");
        } else {
            badge.classList.add("d-none");
        }

    } catch (error) {
        console.error("Unable to load notification count:", error);
    }
});