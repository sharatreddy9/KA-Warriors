
const STORAGE_KEY = "ghostPaperSecurityAlerts";

let alerts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const alertForm = document.getElementById("alert-form");
const alertsList = document.getElementById("alerts-list");

function saveAlerts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
}

function updateStats() {
    document.getElementById("total-alerts").textContent =
        alerts.length;

    document.getElementById("active-alerts").textContent =
        alerts.filter(alert => !alert.resolved).length;

    document.getElementById("resolved-alerts").textContent =
        alerts.filter(alert => alert.resolved).length;
}

function renderAlerts() {
    alertsList.innerHTML = "";

    if (alerts.length === 0) {
        alertsList.innerHTML =
            '<p class="empty-message">No security alerts available yet.</p>';

        updateStats();
        return;
    }

    alerts.forEach(alert => {
        const item = document.createElement("div");
        item.className = "alert-item";

        const details = document.createElement("div");
        details.className = "alert-details";

        const heading = document.createElement("h3");
        heading.textContent = alert.title;

        const category = document.createElement("p");
        category.textContent = "Category: " + alert.category;

        const description = document.createElement("p");
        description.textContent = alert.description;

        const time = document.createElement("p");
        time.textContent = "Created: " + alert.time;

        const severity = document.createElement("span");
        severity.className =
            "alert-badge " + alert.severity.toLowerCase();

        severity.textContent = alert.severity;

        details.appendChild(heading);
        details.appendChild(category);
        details.appendChild(description);
        details.appendChild(time);
        details.appendChild(severity);

        item.appendChild(details);

        if (alert.resolved) {
            const resolved = document.createElement("span");
            resolved.className = "resolved-label";
            resolved.textContent = "✓ Resolved";
            item.appendChild(resolved);
        } else {
            const button = document.createElement("button");
            button.className = "resolve-button";
            button.textContent = "Mark as Resolved";

            button.addEventListener("click", () => {
                alert.resolved = true;
                saveAlerts();
                renderAlerts();
            });

            item.appendChild(button);
        }

        alertsList.appendChild(item);
    });

    updateStats();
}

alertForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("alert-title").value.trim();
    const category = document.getElementById("alert-category").value;
    const severity = document.getElementById("alert-severity").value;
    const description =
        document.getElementById("alert-description").value.trim();

    const newAlert = {
        id: Date.now(),
        title: title,
        category: category,
        severity: severity,
        description: description,
        time: new Date().toLocaleString(),
        resolved: false
    };

    alerts.unshift(newAlert);

    saveAlerts();
    renderAlerts();
    alertForm.reset();

    alert("Security alert generated successfully!");
});

renderAlerts();
