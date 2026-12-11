
// =====================================
// GHOST PAPER - LEAK RISK DETECTOR
// DEMONSTRATION RISK ANALYSIS ENGINE
// =====================================

const analyzeButton = document.getElementById("analyze-button");

const totalEvents = document.getElementById("total-events");
const suspiciousEvents = document.getElementById("suspicious-events");
const highAlerts = document.getElementById("high-alerts");

const riskScore = document.getElementById("risk-score");
const riskLevel = document.getElementById("risk-level");
const riskProgress = document.getElementById("risk-progress");
const riskDescription = document.getElementById("risk-description");

const eventResults = document.getElementById("event-results");
const recommendations = document.getElementById("recommendations");

// Simulated examination security events
const securityEvents = [
  {
    name: "Repeated Failed Login Attempts",
    description: "Multiple unsuccessful login attempts detected.",
    risk: 30,
    severity: "high"
  },
  {
    name: "Unusual Access Time",
    description: "Paper access recorded outside expected hours.",
    risk: 20,
    severity: "medium"
  },
  {
    name: "Unknown Device",
    description: "An unrecognized device accessed the demo account.",
    risk: 25,
    severity: "high"
  },
  {
    name: "Repeated Paper Access",
    description: "Unusually frequent paper access activity recorded.",
    risk: 15,
    severity: "medium"
  },
  {
    name: "Unauthorized Access Attempt",
    description: "An access request did not meet permission rules.",
    risk: 10,
    severity: "low"
  }
];

// Risk calculation
function calculateRisk(events) {

  const rawScore = events.reduce(
    (total, event) => total + event.risk,
    0
  );

  return Math.min(rawScore, 100);
}

// Risk classification
function getRiskLevel(score) {

  if (score >= 70) return "HIGH";

  if (score >= 35) return "MEDIUM";

  return "LOW";
}

// Display event results
function displayEvents(events) {

  eventResults.innerHTML = "";

  events.forEach(event => {

    const item = document.createElement("div");
    item.className = "event-item";

    const details = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = event.name;

    const description = document.createElement("p");
    description.textContent = event.description;

    details.appendChild(heading);
    details.appendChild(description);

    const badge = document.createElement("span");
    badge.className = "event-status " + event.severity;
    badge.textContent = event.severity.toUpperCase();

    item.appendChild(details);
    item.appendChild(badge);

    eventResults.appendChild(item);
  });
}

// Display recommendations
function displayRecommendations(events, level) {

  recommendations.innerHTML = "";

  const advice = [];

  if (events.some(e => e.name === "Repeated Failed Login Attempts")) {
    advice.push("Review repeated failed login events.");
  }

  if (events.some(e => e.name === "Unusual Access Time")) {
    advice.push("Verify whether the access time was authorized.");
  }

  if (events.some(e => e.name === "Unknown Device")) {
    advice.push("Review the unknown device activity.");
  }

  if (events.some(e => e.name === "Repeated Paper Access")) {
    advice.push("Review unusual paper access frequency.");
  }

  if (events.some(e => e.name === "Unauthorized Access Attempt")) {
    advice.push("Investigate the permission violation.");
  }

  if (level === "HIGH") {
    advice.unshift(
      "HIGH RISK: Refer this incident for immediate security review."
    );
  }

  if (level === "MEDIUM") {
    advice.unshift(
      "MEDIUM RISK: Conduct additional security checks."
    );
  }

  if (level === "LOW") {
    advice.unshift(
      "LOW RISK: Continue routine security monitoring."
    );
  }

  advice.forEach(message => {
    const paragraph = document.createElement("p");
    paragraph.textContent = "• " + message;
    recommendations.appendChild(paragraph);
  });
}

function drawRiskTrend(history) {
    const canvas = document.getElementById("risk-trend-chart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.clearRect(0, 0, width, height);

    const records = [...history].reverse();

    if (records.length === 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "15px Arial";
        ctx.fillText("Run an analysis to see the risk trend.", 20, 40);
        return;
    }

    const left = 45;
    const right = width - 20;
    const top = 20;
    const bottom = height - 35;

    ctx.font = "12px Arial";
    ctx.textAlign = "right";

    for (let score = 0; score <= 100; score += 20) {
        const y = bottom - (score / 100) * (bottom - top);

        ctx.strokeStyle = "#263b52";
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.fillText(score, left - 10, y + 4);
    }

    const points = records.map((record, index) => ({
        x: records.length === 1
            ? (left + right) / 2
            : left + index * (right - left) / (records.length - 1),
        y: bottom - (record.score / 100) * (bottom - top)
    }));

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();

    points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    });

    ctx.stroke();

    points.forEach((point, index) => {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.fillText(records[index].score, point.x, point.y - 12);
    });

    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText("Analysis history →", width / 2, height - 5);
}

// Load previous risk analysis history
const savedHistoryContainer = document.getElementById("risk-history");

const savedHistory = JSON.parse(
    localStorage.getItem("ghostPaperRiskHistory") || "[]"
);

if (savedHistoryContainer && savedHistory.length > 0) {
    savedHistoryContainer.innerHTML = "";

    savedHistory.forEach(record => {
        const item = document.createElement("div");
        item.className = "event-item";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = record.level + " RISK — " + record.score + "/100";

        const time = document.createElement("p");
        time.textContent = record.time;

        const badge = document.createElement("span");
        badge.className = "event-status " + record.level.toLowerCase();
        badge.textContent = record.level;

        details.appendChild(heading);
        details.appendChild(time);
        item.appendChild(details);
        item.appendChild(badge);

        savedHistoryContainer.appendChild(item);
    });
}

drawRiskTrend(savedHistory);
// Run analysis
analyzeButton.addEventListener("click", function() {

  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analyzing...";

  setTimeout(function() {

    // Analyze all simulated events
    let detectedEvents = securityEvents.filter(() => Math.random() > 0.4);

if (detectedEvents.length === 0) {
    detectedEvents = [securityEvents[Math.floor(Math.random() * securityEvents.length)]];
}

    const score = calculateRisk(detectedEvents);
    const level = getRiskLevel(score);


// Save risk analysis history
const historyContainer = document.getElementById("risk-history");

const history = JSON.parse(
    localStorage.getItem("ghostPaperRiskHistory") || "[]"
);

history.unshift({
    score: score,
    level: level,
    time: new Date().toLocaleString()
});

// Keep the latest 10 records
const recentHistory = history.slice(0, 10);

localStorage.setItem(
    "ghostPaperRiskHistory",
    JSON.stringify(recentHistory)
);
drawRiskTrend(recentHistory);
// Display saved history
historyContainer.innerHTML = "";

recentHistory.forEach(record => {
    const item = document.createElement("div");
    item.className = "event-item";

    const details = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = record.level + " RISK — " + record.score + "/100";

    const time = document.createElement("p");
    time.textContent = record.time;

    const badge = document.createElement("span");
    badge.className = "event-status " + record.level.toLowerCase();
    badge.textContent = record.level;

    details.appendChild(heading);
    details.appendChild(time);
    item.appendChild(details);
    item.appendChild(badge);

    historyContainer.appendChild(item);
});


    // Update dashboard statistics
    totalEvents.textContent = detectedEvents.length + 123;

    suspiciousEvents.textContent =
      detectedEvents.length;

    highAlerts.textContent =
      detectedEvents.filter(e => e.severity === "high").length;

    // Update risk score
    riskScore.textContent = score + "/100";

    riskLevel.textContent = level + " RISK";
    riskLevel.className = "risk-badge " + level.toLowerCase();

    riskProgress.style.width = score + "%";

    riskDescription.textContent =
      level === "HIGH"
        ? "Multiple risk indicators detected. Security review is recommended."
        : level === "MEDIUM"
        ? "Some unusual activity detected. Additional review is recommended."
        : "No major risk indicators detected.";

    // Display results
    displayEvents(detectedEvents);
    displayRecommendations(detectedEvents, level);

    analyzeButton.disabled = false;
    analyzeButton.textContent = "Run Analysis Again →";

  }, 1000);

});
