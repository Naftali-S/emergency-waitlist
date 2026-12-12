/**
 * staff.js
 * Staff queue page: shows the waiting list and lets staff change a patient's
 * CTAS level or mark them as treated
 */

const token = sessionStorage.getItem("token");
const queueBody = document.getElementById("queue-body");
const message = document.getElementById("message");

// The 5 CTAS levels, loaded once from /api/priorities for the dropdowns
let priorities = [];

/**
 * Sends a request with the sign-in token in the Authorization header.
 * Goes back to the sign-in page if the token is missing or no longer valid
 * @param {string} url
 * @param {object} options - Same options as fetch
 * @returns {Promise<Response>}
 */
async function staffFetch(url, options = {}) {
    options.headers = options.headers || {};
    options.headers["Authorization"] = "Bearer " + token;

    const response = await fetch(url, options);
    if (response.status === 401) {
        sessionStorage.removeItem("token");
        window.location.href = "/login";
    }
    return response;
}

/**
 * Gets the waiting queue from the server and shows it in the table
 */
async function loadQueue() {
    try {
        const response = await staffFetch("/api/staff/queue");
        if (!response.ok) {
            message.textContent = "Could not load the queue.";
            return;
        }
        const patients = await response.json();
        showQueue(patients);
    } catch (err) {
        message.textContent = "Could not reach the server.";
    }
}

/**
 * Rebuilds the table rows from the list of waiting patients
 * @param {object[]} patients - Rows from /api/staff/queue
 */
function showQueue(patients) {
    queueBody.innerHTML = "";

    if (patients.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 8;
        cell.textContent = "No patients waiting.";
        row.appendChild(cell);
        queueBody.appendChild(row);
        return;
    }

    for (const patient of patients) {
        const row = document.createElement("tr");

        addCell(row, patient.level + " " + patient.priority_name);
        addCell(row, patient.first_name + " " + patient.last_name);
        addCell(row, patient.code);
        addCell(row, patient.chief_complaint);
        // arrival_time looks like "2026-12-11 20:57:01"
        addCell(row, patient.arrival_time.slice(11, 16));

        // Flag patients who have waited longer than their level's target time
        const waitedCell = addCell(row, patient.minutes_waited + " min");
        if (patient.minutes_waited > patient.approximate_time) {
            waitedCell.textContent += " (Over target)";
            waitedCell.classList.add("over-target");
        }

        // Dropdown to change the CTAS level
        const levelCell = document.createElement("td");
        levelCell.appendChild(createLevelSelect(patient));
        row.appendChild(levelCell);

        // Button to mark the patient as treated
        const actionCell = document.createElement("td");
        const treatedButton = document.createElement("button");
        treatedButton.type = "button";
        treatedButton.textContent = "Mark treated";
        treatedButton.addEventListener("click", () => markTreated(patient));
        actionCell.appendChild(treatedButton);
        row.appendChild(actionCell);

        queueBody.appendChild(row);
    }
}

/**
 * Adds a table cell with plain text to a row
 * @param {HTMLTableRowElement} row
 * @param {string} text
 * @returns {HTMLTableCellElement}
 */
function addCell(row, text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    row.appendChild(cell);
    return cell;
}

/**
 * Creates a dropdown of the CTAS levels with the patient's current level selected
 * @param {object} patient
 * @returns {HTMLSelectElement}
 */
function createLevelSelect(patient) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", "CTAS level for " + patient.first_name + " " + patient.last_name);

    for (const priority of priorities) {
        const option = document.createElement("option");
        option.value = priority.level;
        option.textContent = priority.level + " " + priority.name;
        if (priority.level === patient.level) {
            option.selected = true;
        }
        select.appendChild(option);
    }

    select.addEventListener("change", () => changeLevel(patient, Number(select.value)));
    return select;
}

/**
 * Sends a patient's new CTAS level to the server, then reloads the queue
 * @param {object} patient
 * @param {number} level
 */
async function changeLevel(patient, level) {
    message.textContent = "";
    const response = await staffFetch("/api/staff/patients/" + patient.patient_id + "/priority", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level: level })
    });
    if (!response.ok) {
        const data = await response.json();
        message.textContent = data.error;
    }
    loadQueue();
}

/**
 * Marks a patient as treated after confirming, then reloads the queue
 * @param {object} patient
 */
async function markTreated(patient) {
    const name = patient.first_name + " " + patient.last_name;
    if (!confirm("Mark " + name + " as treated? They will be removed from the queue.")) {
        return;
    }

    message.textContent = "";
    const response = await staffFetch("/api/staff/patients/" + patient.patient_id + "/treated", {
        method: "PATCH"
    });
    if (!response.ok) {
        const data = await response.json();
        message.textContent = data.error;
    }
    loadQueue();
}

/**
 * Loads the CTAS levels and the queue, then refreshes the queue every 30 seconds
 */
async function start() {
    // No token at all: go straight to sign in
    if (!token) {
        window.location.href = "/login";
        return;
    }

    const response = await fetch("/api/priorities");
    priorities = await response.json();

    loadQueue();
    setInterval(loadQueue, 30000);
}

// Sign out: delete the token on the server and in the browser
document.getElementById("sign-out").addEventListener("click", async () => {
    await staffFetch("/api/staff/logout", { method: "POST" });
    sessionStorage.removeItem("token");
    window.location.href = "/login";
});

start();