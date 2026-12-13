/**
 * staff.js
 * Staff queue page: shows the waiting list and lets staff change a patient's
 * CTAS level or mark them as treated.
 * Uses token and staffFetch from staff-api.js, which loads first
 */

const queueBody = document.getElementById("queue-body");
const message = document.getElementById("message");

// The 5 CTAS levels, loaded once from /api/priorities for the dropdowns
let priorities = [];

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

        // CTAS badge, e.g. "3 Urgent", coloured by level (see styles.css)
        const badgeCell = addCell(row, "", "CTAS level");
        const badge = document.createElement("span");
        badge.className = "badge ctas-" + patient.level;
        badge.textContent = patient.level + " " + patient.priority_name;
        badgeCell.appendChild(badge);
        addCell(row, patient.first_name + " " + patient.last_name, "Patient");
        addCell(row, patient.code, "Code");
        addCell(row, patient.chief_complaint, "Reason for visit");
        // Arrival time in local time
        const arrived = new Date(patient.arrival_seconds * 1000);
        addCell(row, arrived.toTimeString().slice(0, 5), "Arrived");

        // Flag patients who have waited longer than their level's target time
        const waitedCell = addCell(row, patient.minutes_waited + " min", "Waited");
        if (patient.minutes_waited > patient.approximate_time) {
            waitedCell.textContent += " (Over target)";
            waitedCell.classList.add("over-target");
        }

        // Dropdown to change the CTAS level
        const levelCell = document.createElement("td");
        levelCell.dataset.label = "Change level";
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
 * Adds a table cell with plain text to a row.
 * The label is the column name, shown beside the value on small screens
 * @param {HTMLTableRowElement} row
 * @param {string} text
 * @param {string} label
 * @returns {HTMLTableCellElement}
 */
function addCell(row, text, label) {
    const cell = document.createElement("td");
    cell.textContent = text;
    cell.dataset.label = label;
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
    const response = await fetch("/api/priorities");
    priorities = await response.json();

    loadQueue();
    setInterval(loadQueue, 30000);
}

start();