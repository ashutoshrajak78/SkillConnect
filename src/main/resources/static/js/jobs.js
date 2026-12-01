const jobsContainer = document.getElementById("jobsContainer");
const searchForm = document.getElementById("searchForm");

let currentPage = 0;
const pageSize = 10;

async function loadJobs() {

    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const emptyMessage = document.getElementById("emptyMessage");

    loadingMessage.style.display = "block";
    errorMessage.style.display = "none";
    emptyMessage.style.display = "none";

    jobsContainer.innerHTML = "";

    const title = document.getElementById("title").value.trim();
    const location = document.getElementById("location").value.trim();
    const employmentType = document.getElementById("employmentType").value;

    const [sortBy, direction] =
        document.getElementById("sortOrder").value.split(",");

    const params = new URLSearchParams({
        page: currentPage,
        size: pageSize,
        sortBy: sortBy,
        direction: direction
    });

    if (title) params.append("title", title);
    if (location) params.append("location", location);
    if (employmentType) params.append("employmentType", employmentType);

    try {

        const response = await fetch(`/api/jobs/search?${params.toString()}`);

        if (!response.ok) {
            throw new Error("Unable to load jobs. Please try again.");
        }

        const data = await response.json();

        const jobs = data.content || [];

        loadingMessage.style.display = "none";

        const page = data.page;

        document.getElementById("resultInfo").textContent =
            `${page.totalElements} job(s) found`;

        document.getElementById("pageInfo").textContent =
            `Page ${page.totalPages > 0 ? page.number + 1 : 0} of ${page.totalPages}`;

        document.getElementById("previousBtn").disabled =
            page.number === 0;

        document.getElementById("nextBtn").disabled =
            page.number >= page.totalPages - 1;

        if (jobs.length === 0) {
            emptyMessage.style.display = "block";
            return;
        }

        jobs.forEach(job => {

            const card = document.createElement("div");
            card.className = "job-card";

            const titleElement = document.createElement("h5");
            titleElement.className = "job-title";
            titleElement.textContent = job.title || "Untitled Job";

            const metaElement = document.createElement("p");
            metaElement.className = "job-meta";
            metaElement.textContent =
                `${job.recruiterName || "Recruiter"} • ${job.location || "Location not specified"}`;

            const badge = document.createElement("span");
            badge.className = "employment-badge";
            badge.textContent = (job.employmentType || "Not specified")
                .replaceAll("_", " ");

            const description = document.createElement("p");
            description.className = "job-description";
            description.textContent = job.description || "No description available.";

            const salary = document.createElement("p");
            salary.className = "fw-semibold mb-3";
            salary.textContent = job.salary
                ? `Salary: ${job.salary}`
                : "Salary: Not specified";

            const detailsLink = document.createElement("a");
            detailsLink.className = "view-btn";
            detailsLink.href = `/job-details.html?id=${encodeURIComponent(job.id)}`;
            detailsLink.textContent = "View Details";

            card.append(
                titleElement,
                metaElement,
                badge,
                description,
                salary,
                detailsLink
            );

            jobsContainer.appendChild(card);
        });

    } catch (error) {

        loadingMessage.style.display = "none";
        errorMessage.textContent = error.message;
        errorMessage.style.display = "block";

    }
}

// Search jobs
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    currentPage = 0;
    loadJobs();
});

// Change sorting
document.getElementById("sortOrder").addEventListener("change", function () {
    currentPage = 0;
    loadJobs();
});

// Previous page
document.getElementById("previousBtn").addEventListener("click", function () {
    if (currentPage > 0) {
        currentPage--;
        loadJobs();
    }
});

// Next page
document.getElementById("nextBtn").addEventListener("click", function () {
    currentPage++;
    loadJobs();
});

// Initial load
loadJobs();