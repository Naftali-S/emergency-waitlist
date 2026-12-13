/**
 * status.js
 * Patient wait status page: shows the estimated wait and checks again every 30 seconds
 */

const lastName = sessionStorage.getItem("lastName");
const code = sessionStorage.getItem("code");

const greeting = document.getElementById("greeting");
const wait = document.getElementById("wait");
const ahead = document.getElementById("ahead");
const message = document.getElementById("message");
const updated = document.getElementById("updated");

/**
 * Asks the server for this patient's wait and shows it on the page
 */
async function loadStatus() {
    try {
        const response = await fetch("/api/patient/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lastName: lastName, code: code })
        });
        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.error;
            return;
        }
        message.textContent = "";
        greeting.textContent = "Hi " + data.firstName;

        if (data.status === "treated") {
            wait.textContent = "You have been seen";
            ahead.textContent = "";
        } else if (data.patientsAhead === 0) {
            wait.textContent = "You're next";
            ahead.textContent = "No one is ahead of you.";
        } else {
            wait.textContent = "About " + data.estimatedMinutes + " min";
            ahead.textContent = data.patientsAhead + " patient(s) ahead of you.";
        }

        // Time of this check in 24-hour time
        updated.textContent = new Date().toTimeString().slice(0, 5);
    } catch (err) {
        message.textContent = "Could not reach the server. Trying again soon.";
    }
}

// Sign out: forget the name and code, go back to the sign-in page
document.getElementById("sign-out").addEventListener("click", () => {
    sessionStorage.removeItem("lastName");
    sessionStorage.removeItem("code");
    window.location.href = "/";
});

// Not signed in: go back to sign-in page. Otherwise check now and every 30 seconds
if (!lastName || !code) {
    window.location.href = "/";
} else {
    loadStatus();
    setInterval(loadStatus, 30000);
}