
const topics = [
  "Mathematics", "Physics", "Chemistry", "Biology", "Computer Science",
  "English", "History", "Geography", "Economics", "General Knowledge"
];

let questions = [
  { id: "Q001", text: "What is the value of pi approximately?", topic: "Mathematics", difficulty: "Easy", setter: "Setter 01" },
  { id: "Q002", text: "Explain Newton's first law of motion.", topic: "Physics", difficulty: "Medium", setter: "Setter 02" },
  { id: "Q003", text: "What is the chemical symbol for gold?", topic: "Chemistry", difficulty: "Easy", setter: "Setter 03" },
  { id: "Q004", text: "What is the basic unit of life?", topic: "Biology", difficulty: "Easy", setter: "Setter 04" },
  { id: "Q005", text: "What does HTML stand for?", topic: "Computer Science", difficulty: "Easy", setter: "Setter 05" },
  { id: "Q006", text: "Define a metaphor.", topic: "English", difficulty: "Medium", setter: "Setter 06" },
  { id: "Q007", text: "What is a constitution?", topic: "History", difficulty: "Medium", setter: "Setter 07" },
  { id: "Q008", text: "What is latitude?", topic: "Geography", difficulty: "Easy", setter: "Setter 08" },
  { id: "Q009", text: "Define opportunity cost.", topic: "Economics", difficulty: "Medium", setter: "Setter 09" },
  { id: "Q010", text: "Which planet is known as the Red Planet?", topic: "General Knowledge", difficulty: "Easy", setter: "Setter 10" }
];

let papers = [
  { id: "GP-2026-001", centre: "CENTRE-001", release: "2026-12-15 09:00", status: "Pending", approvals: 2 },
  { id: "GP-2026-002", centre: "CENTRE-020", release: "2026-12-16 10:00", status: "Pending", approvals: 1 }
];

const trustees = [
  "Trustee 01", "Trustee 02", "Trustee 03",
  "Trustee 04", "Trustee 05"
];

let approvals = {};
let auditEvents = [];

const $ = id => document.getElementById(id);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function logEvent(event, reference = "-") {
  auditEvents.unshift({
    time: new Date().toLocaleTimeString(),
    actor: "Demo Admin",
    event,
    reference
  });

  renderAudit();
}

function notify(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2500);
}

// NAVIGATION

const pageInfo = {
  overview: ["Overview", "Monitor examination preparation, authorization and centre readiness."],
  "question-bank": ["Question Bank", "Browse and manage examination questions."],
  "paper-generator": ["Paper Generator", "Create a balanced examination paper."],
  "secure-papers": ["Secure Papers", "Review examination paper records."],
  "trustee-approvals": ["Trustee Approvals", "Manage the five-trustee approval workflow."],
  "exam-centre": ["Exam Centre", "Review papers assigned to an examination centre."],
  "offline-access": ["Offline Access", "Preview the offline authorization concept."],
  "leak-investigation": ["Leak Investigation", "Compare suspected question IDs with demo records."],
  "audit-trail": ["Audit Trail", "Review actions performed in this browser session."]
};

function showPage(page) {
  if (page === "ai-leak-risk") {
    window.location.href = "leak-risk.html";
    return;
}

if (page === "access-control") {
    window.location.href = "access-control.html";
    return;
}
if (page === "emergency-alerts") {
        window.location.href = "security-alerts.html";
        return;
    }
if (page === "tamper-audit") {
    window.location.href = "tamper-audit.html";
    return;
}
  if (!pageInfo[page]) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === `page-${page}`);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  $("page-title").textContent = pageInfo[page][0];
  $("page-subtitle").textContent = pageInfo[page][1];
  $("crumb-current").textContent = page.toUpperCase().replaceAll("-", " ");

  if (page === "secure-papers") renderPapers();
  if (page === "trustee-approvals") renderTrustees();
  if (page === "question-bank") renderQuestions();
  
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

// DATE

$("current-date").textContent = new Date().toLocaleDateString(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric"
});

// QUESTION BANK

function populateTopicOptions() {
  $("topic-filter").innerHTML =
    '<option value="">All topics</option>' +
    topics.map(t => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join("");

  $("new-question-topic").innerHTML =
    topics.map(t => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join("");

  $("new-question-setter").innerHTML =
    Array.from({ length: 40 }, (_, i) =>
      `<option>Setter ${String(i + 1).padStart(2, "0")}</option>`
    ).join("");
}

function renderQuestions() {
  const search = $("question-search").value.toLowerCase();
  const topic = $("topic-filter").value;
  const difficulty = $("difficulty-filter").value;

  const filtered = questions.filter(q =>
    (q.text.toLowerCase().includes(search) || q.id.toLowerCase().includes(search)) &&
    (!topic || q.topic === topic) &&
    (!difficulty || q.difficulty === difficulty)
  );

  $("question-rows").innerHTML = filtered.length
    ? filtered.map(q => `
      <tr>
        <td>${escapeHTML(q.id)}</td>
        <td>${escapeHTML(q.text)}</td>
        <td>${escapeHTML(q.topic)}</td>
        <td>${escapeHTML(q.difficulty)}</td>
        <td>${escapeHTML(q.setter)}</td>
      </tr>
    `).join("")
    : '<tr><td colspan="5">No matching questions found.</td></tr>';

  $("question-count").textContent = questions.length;
}

["question-search", "topic-filter", "difficulty-filter"].forEach(id => {
  $(id).addEventListener("input", renderQuestions);
  $(id).addEventListener("change", renderQuestions);
});

$("show-add-question").addEventListener("click", () => {
  $("question-modal").classList.add("open");
});

document.querySelectorAll("[data-close-modal]").forEach(button => {
  button.addEventListener("click", () => {
    $("question-modal").classList.remove("open");
  });
});

$("question-form").addEventListener("submit", event => {
  event.preventDefault();

  const text = $("new-question-text").value.trim();
  if (!text) return;

  const id = "Q" + String(questions.length + 1).padStart(3, "0");

  questions.push({
    id,
    text,
    topic: $("new-question-topic").value,
    difficulty: $("new-question-difficulty").value,
    setter: $("new-question-setter").value
  });

  $("question-form").reset();
  $("question-modal").classList.remove("open");

  renderQuestions();
  logEvent("Question added", id);
  notify("Question added successfully!");
});

// PAPER GENERATOR

function renderPapers() {
  const rows = papers.map(p => `
    <tr>
      <td>${escapeHTML(p.id)}</td>
      <td>${escapeHTML(p.centre)}</td>
      <td>${escapeHTML(p.release)}</td>
      <td><span class="status-pill ${p.approvals >= 3 ? "" : "status-pending"}">${p.approvals >= 3 ? "Approved demo" : escapeHTML(p.status)}</span></td>
      <td>${p.approvals} / 5</td>
    </tr>
  `).join("");

  $("all-papers").innerHTML = rows;

  $("recent-papers").innerHTML = papers.slice(0, 3).map(p => `
    <tr>
      <td>${escapeHTML(p.id)}</td>
      <td>${escapeHTML(p.centre)}</td>
      <td><span class="status-pill ${p.approvals >= 3 ? "" : "status-pending"}">${p.approvals >= 3 ? "Approved demo" : "Pending"}</span></td>
      <td>${p.approvals} / 5</td>
    </tr>
  `).join("");

  $("stat-papers").textContent = String(papers.length).padStart(2, "0");
  $("stat-pending").textContent = String(papers.filter(p => p.approvals < 3).length).padStart(2, "0");

  updateApprovalPaperOptions();
}

$("generate-form").addEventListener("submit", event => {
  event.preventDefault();

  const id = "GP-2026-" + String(papers.length + 1).padStart(3, "0");
  const centre = $("paper-centre").value.trim();
  const releaseValue = $("paper-release").value;

  if (!centre || !releaseValue) {
    notify("Please complete all fields.");
    return;
  }

  const paper = {
    id,
    centre,
    release: new Date(releaseValue).toLocaleString(),
    status: "Pending",
    approvals: 0
  };

  papers.push(paper);
  approvals[id] = [];

  renderPapers();
  renderTrustees();

  $("generation-result").innerHTML = `
    <div class="notice">
      <span>✓</span>
      <div>
        <b>Demo paper record created</b>
        <p>Paper ID: ${escapeHTML(id)}. This is a UI record, not a generated or encrypted examination paper.</p>
      </div>
    </div>
  `;

  logEvent("Demo paper record created", id);
  notify("Demo paper record created!");
});

// TRUSTEE APPROVALS

function updateApprovalPaperOptions() {
  const select = $("approval-paper");
  if (!select) return;

  const previous = select.value;

  select.innerHTML = papers.map(p =>
    `<option value="${escapeHTML(p.id)}">${escapeHTML(p.id)} — ${escapeHTML(p.centre)}</option>`
  ).join("");

  if (papers.some(p => p.id === previous)) select.value = previous;
}

function renderTrustees() {
  updateApprovalPaperOptions();

  const paperId = $("approval-paper").value;
  if (!paperId) return;

  const selected = approvals[paperId] || [];

  $("trustee-grid").innerHTML = trustees.map((name, index) => {
    const approved = selected.includes(name);

    return `
      <div class="trustee-card ${approved ? "approved" : ""}">
        <div class="avatar" style="margin:auto">T${index + 1}</div>
        <strong>${name}</strong>
        <small>${approved ? "Approved (demo)" : "Awaiting approval"}</small>
        <button data-trustee="${name}" ${approved ? "disabled" : ""}>
          ${approved ? "Approved" : "Approve demo"}
        </button>
      </div>
    `;
  }).join("");

  $("trustee-grid").querySelectorAll("[data-trustee]").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.trustee;
      if (!approvals[paperId]) approvals[paperId] = [];

      if (!approvals[paperId].includes(name)) {
        approvals[paperId].push(name);
      }

      const paper = papers.find(p => p.id === paperId);
      paper.approvals = approvals[paperId].length;

      renderTrustees();
      renderPapers();

      logEvent("Demo trustee approval", `${paperId} / ${name}`);
      notify("Demo approval recorded.");
    });
  });

  $("approval-count").textContent = `${selected.length} / 5`;
  $("approval-progress").style.width = `${selected.length * 20}%`;

  $("approval-message").textContent = selected.length >= 3
    ? "The 3-of-5 demo threshold has been reached."
    : `${3 - selected.length} more demo approval(s) required.`;
}

$("approval-paper").addEventListener("change", renderTrustees);

// EXAM CENTRE

$("check-centre").addEventListener("click", () => {
  const centre = $("centre-search").value.trim().toUpperCase();

  const matching = papers.filter(p => p.centre.toUpperCase() === centre);

  $("centre-results").innerHTML = matching.length
    ? matching.map(p => `
      <div class="rule-card">
        <div>
          <strong>${escapeHTML(p.id)}</strong>
          <span>${escapeHTML(p.release)}</span>
          <p>${p.approvals} / 5 demo approvals</p>
        </div>
      </div>
    `).join("")
    : '<div class="empty-state"><h3>No paper records found</h3><p>Check the centre ID and try again.</p></div>';

  logEvent("Centre lookup", centre || "Empty ID");
});

// OFFLINE ACCESS PREVIEW

$("offline-form").addEventListener("submit", event => {
  event.preventDefault();

  const centre = $("offline-centre").value.trim();
  const paper = $("offline-paper").value.trim();

  if (!centre || !paper) return;

  const result = $("offline-result");
  result.classList.remove("hidden");

  result.innerHTML = `
    <b>Demo authorization reference</b><br>
    Centre: ${escapeHTML(centre)}<br>
    Paper: ${escapeHTML(paper)}<br>
    Mode: Offline concept preview<br>
    <br>
    <span class="status-pill status-pending">NOT CRYPTOGRAPHICALLY VERIFIED</span>
    <p>This is a display-only preview, not a signed token or release authorization.</p>
  `;

  logEvent("Offline preview opened", paper);
});

// LEAK INVESTIGATION

$("run-investigation").addEventListener("click", () => {
  const raw = $("leak-ids").value.trim();

  const ids = raw.split(",")
    .map(value => value.trim().toUpperCase())
    .filter(Boolean);

  if (!ids.length) {
    notify("Enter at least one question ID.");
    return;
  }

  const matches = questions.filter(q => ids.includes(q.id.toUpperCase()));

  $("leak-results").innerHTML = `
    <div class="rule-card">
      <strong>${matches.length}</strong>
      <span>Matching demo question record(s)</span>
    </div>
    ${matches.length
      ? matches.map(q => `
        <div class="rule-card">
          <div>
            <strong>${escapeHTML(q.id)}</strong>
            <span>${escapeHTML(q.topic)} • ${escapeHTML(q.difficulty)}</span>
            <p>${escapeHTML(q.text)}</p>
          </div>
        </div>
      `).join("")
      : '<p>No matching question IDs were found in the current demo data.</p>'
    }
    <p class="page-subtitle">Matches are investigative leads only; they do not identify a source or prove wrongdoing.</p>
  `;

  logEvent("Question ID comparison", ids.join(", "));
});

// AUDIT TRAIL

function renderAudit() {
  $("audit-rows").innerHTML = auditEvents.length
    ? auditEvents.map(item => `
      <tr>
        <td>${escapeHTML(item.time)}</td>
        <td>${escapeHTML(item.actor)}</td>
        <td>${escapeHTML(item.event)}</td>
        <td>${escapeHTML(item.reference)}</td>
      </tr>
    `).join("")
    : '<tr><td colspan="4">No actions recorded yet.</td></tr>';
}

// INITIAL SETUP

populateTopicOptions();
renderQuestions();
renderPapers();
renderTrustees();
renderAudit();
logEvent("Dashboard opened", "GHOST PAPER");


// Display the currently logged-in user's details
const profileUser = JSON.parse(
  sessionStorage.getItem("ghostPaperUser") || "null"
);

if (profileUser) {
  const nameElement = document.getElementById("user-name");
  const roleElement = document.getElementById("user-role");
  const avatarElement = document.getElementById("user-avatar");

  if (nameElement) {
    nameElement.textContent = profileUser.name || "User";
  }

  if (roleElement) {
    roleElement.textContent = profileUser.role || "User";
  }

  if (avatarElement) {
    const initials = (profileUser.name || "User")
      .trim()
      .split(/\s+/)
      .map(part => part[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

    avatarElement.textContent = initials;
  }
}

// Update top-right avatar with logged-in user's initials
const topAvatarElement = document.getElementById("top-user-avatar");

const currentProfile = JSON.parse(
  sessionStorage.getItem("ghostPaperUser") || "null"
);

if (topAvatarElement && currentProfile) {
  const initials = (currentProfile.name || "User")
    .trim()
    .split(/\s+/)
    .map(part => part[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  topAvatarElement.textContent = initials;
}

// Hide Login and Register links for logged-in users
const activeUser = sessionStorage.getItem("ghostPaperUser");

if (activeUser) {
  document.querySelectorAll(
    'a[href="login.html"], a[href="register.html"]'
  ).forEach(link => {
    link.style.display = "none";
  });
}

// GHOST PAPER USER ACCOUNT PANEL

const accountToggle = document.getElementById("profile-toggle");
const accountDropdown = document.getElementById("profile-dropdown");
const logoutButton = document.getElementById("logout-button");

const accountUser = JSON.parse(
  sessionStorage.getItem("ghostPaperUser") || "null"
);

// Display account information
if (accountUser) {
  document.getElementById("account-name").textContent =
    accountUser.name || "User";

  document.getElementById("account-id").textContent =
    accountUser.email || "Not available";

  document.getElementById("account-role").textContent =
    accountUser.role || "User";
}

// Open and close account panel
if (accountToggle && accountDropdown) {
  accountToggle.addEventListener("click", function() {
    accountDropdown.hidden = !accountDropdown.hidden;
  });
}

// Logout
if (logoutButton) {
  logoutButton.addEventListener("click", function() {

    const confirmLogout = confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      sessionStorage.removeItem("ghostPaperUser");

      window.location.replace("login.html");
    }

  });
}

// Close panel when clicking outside
document.addEventListener("click", function(event) {
  if (
    accountDropdown &&
    accountToggle &&
    !accountDropdown.contains(event.target) &&
    !accountToggle.contains(event.target)
  ) {
    accountDropdown.hidden = true;
  }
});
