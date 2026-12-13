/**
 * intake.js
 * Add patient page: sends a new patient to the server and shows their code.
 * Uses staffFetch from staff-api.js, which loads first
 */

const form = document.getElementById("intake-form");
const levelSelect = document.getElementById("level");
const message = document.getElementById("message");
const result = document.getElementById("result");

/**
 * Fills the CTAS level dropdown from /api/priorities
 */
async function loadLevels() {
  try {
    const response = await fetch("/api/priorities");
    const priorities = await response.json();

    for (const priority of priorities) {
      const option = document.createElement("option");
      option.value = priority.level;
      option.textContent = priority.level + " " + priority.name;
      levelSelect.appendChild(option);
    }
  } catch (err) {
    message.textContent = "Could not load CTAS levels.";
  }
}

// Add patient: send the form to the server and show the new patient's code
form.addEventListener("submit", async (event) => {
  // Stop the browser's normal form submit
  event.preventDefault();
  message.textContent = "";
  result.hidden = true;

  const patient = {
    firstName: document.getElementById("first-name").value.trim(),
    lastName: document.getElementById("last-name").value.trim(),
    chiefComplaint: document.getElementById("complaint").value.trim(),
    level: Number(levelSelect.value),
  };

  try {
    const response = await staffFetch("/api/staff/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patient),
    });
    const data = await response.json();

    if (!response.ok) {
      message.textContent = data.error;
      return;
    }

    // Show the code so staff can give it to the patient, then clear the form
    document.getElementById("result-name").textContent =
      patient.firstName + " " + patient.lastName;
    document.getElementById("result-code").textContent = data.code;
    result.hidden = false;
    form.reset();
  } catch (err) {
    message.textContent = "Could not reach the server. Try again.";
  }
});

loadLevels();
