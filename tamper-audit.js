
const STORAGE_KEY = "ghostPaperAuditRecords";

let auditRecords = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
);

const auditForm = document.getElementById("audit-form");
const auditList = document.getElementById("audit-list");
const verifyButton = document.getElementById("verify-button");
const verificationResult =
    document.getElementById("verification-result");

// Generate a SHA-256 hash for an audit record.
async function generateHash(data) {
    const encodedData = new TextEncoder().encode(
        JSON.stringify(data)
    );

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        encodedData
    );

    return Array.from(new Uint8Array(hashBuffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Store audit records.
function saveRecords() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(auditRecords)
    );
}

// Update statistics.
function updateStats() {
    document.getElementById("total-records").textContent =
        auditRecords.length;

    document.getElementById("verified-records").textContent =
        auditRecords.length;

    document.getElementById("integrity-issues").textContent = "0";
}

// Display audit records.
function renderRecords() {
    auditList.innerHTML = "";

    if (auditRecords.length === 0) {
        auditList.innerHTML =
            '<p class="empty-message">No audit records available yet.</p>';

        updateStats();
        return;
    }

    auditRecords.forEach(record => {
        const item = document.createElement("div");
        item.className = "audit-item";

        const heading = document.createElement("h3");
        heading.textContent = record.activity;

        const actor = document.createElement("p");
        actor.textContent = "Performed by: " + record.actor;

        const description = document.createElement("p");
        description.textContent = record.description;

        const time = document.createElement("p");
        time.textContent = "Date: " + record.time;

        const hash = document.createElement("p");
        hash.className = "hash-text";
        hash.textContent = "SHA-256: " + record.hash;

        const badge = document.createElement("span");
        badge.className = "integrity-badge verified";
        badge.textContent = "RECORDED";

        item.appendChild(heading);
        item.appendChild(actor);
        item.appendChild(description);
        item.appendChild(time);
        item.appendChild(hash);
        item.appendChild(badge);

        auditList.appendChild(item);
    });

    updateStats();
}

// Add a new audit record.
auditForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const actor = document.getElementById("actor-name").value.trim();
    const activity = document.getElementById("activity-type").value;
    const description = document.getElementById(
        "activity-description"
    ).value.trim();

    const previousHash = auditRecords.length > 0
        ? auditRecords[auditRecords.length - 1].hash
        : "GENESIS";

    const recordData = {
        id: Date.now(),
        actor: actor,
        activity: activity,
        description: description,
        time: new Date().toISOString(),
        previousHash: previousHash
    };

    const hash = await generateHash(recordData);

    auditRecords.push({
        ...recordData,
        hash: hash
    });

    saveRecords();
    renderRecords();
    auditForm.reset();

    alert("Audit record added successfully!");
});

// Verify the hash chain and record contents.
verifyButton.addEventListener("click", async function() {
    let valid = true;

    for (let i = 0; i < auditRecords.length; i++) {
        const record = auditRecords[i];

        const expectedPreviousHash = i === 0
            ? "GENESIS"
            : auditRecords[i - 1].hash;

        const recordData = {
            id: record.id,
            actor: record.actor,
            activity: record.activity,
            description: record.description,
            time: record.time,
            previousHash: record.previousHash
        };

        const calculatedHash = await generateHash(recordData);

        if (
            calculatedHash !== record.hash ||
            record.previousHash !== expectedPreviousHash
        ) {
            valid = false;
            break;
        }
    }

    if (valid) {
        verificationResult.className = "verification-result verified";
        verificationResult.textContent =
            "✓ Integrity Verified: All audit records passed verification.";
    } else {
        verificationResult.className = "verification-result tampered";
        verificationResult.textContent =
            "⚠ Integrity Warning: One or more audit records have been modified.";
    }

    document.getElementById("integrity-issues").textContent =
        valid ? "0" : "1";
});

// Initial page loading.
renderRecords();
