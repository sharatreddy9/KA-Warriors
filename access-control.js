
const STORAGE_KEY = "ghostPaperAccessDemoUsers";

let users = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

// Import registered users for demonstration.
// Password data is never copied.
if (users.length === 0) {
    const registeredUsers = JSON.parse(
        localStorage.getItem("ghostPaperUsers") || "[]"
    );

    users = registeredUsers.map((user, index) => ({
        id: Date.now() + index,
        name: user.name,
        email: user.email,
        role: user.role || "Exam Centre",
        status: "Authorized"
    }));

    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

const userForm = document.getElementById("user-form");
const userTable = document.getElementById("user-table");

function saveUsers() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function updateStats() {
    document.getElementById("total-users").textContent = users.length;

    document.getElementById("authorized-users").textContent =
        users.filter(user => user.status === "Authorized").length;

    document.getElementById("restricted-users").textContent =
        users.filter(user => user.status === "Restricted").length;
}

function renderUsers() {
    userTable.innerHTML = "";

    if (users.length === 0) {
        userTable.innerHTML =
            '<tr><td colspan="4">No users added yet.</td></tr>';
        updateStats();
        return;
    }

    users.forEach(user => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = user.name;

        const roleCell = document.createElement("td");
        roleCell.textContent = user.role;

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className =
            "status-badge " + user.status.toLowerCase();

        statusBadge.textContent = user.status;
        statusCell.appendChild(statusBadge);

        const actionCell = document.createElement("td");
        const actionButton = document.createElement("button");

        actionButton.className = "action-button";

        actionButton.textContent =
            user.status === "Authorized" ? "Restrict" : "Authorize";

        actionButton.addEventListener("click", () => {
            user.status =
                user.status === "Authorized" ? "Restricted" : "Authorized";

            saveUsers();
            renderUsers();
        });

        actionCell.appendChild(actionButton);

        row.appendChild(nameCell);
        row.appendChild(roleCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        userTable.appendChild(row);
    });

    updateStats();
}

userForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("user-name").value.trim();
    const email = document.getElementById("user-email").value.trim();
    const role = document.getElementById("user-role").value;

    if (users.some(user =>
        user.email.toLowerCase() === email.toLowerCase()
    )) {
        alert("A user with this email already exists.");
        return;
    }

    users.push({
        id: Date.now(),
        name: name,
        email: email,
        role: role,
        status: "Authorized"
    });

    saveUsers();
    renderUsers();
    userForm.reset();

    alert("Demo user added successfully!");
});

renderUsers();
