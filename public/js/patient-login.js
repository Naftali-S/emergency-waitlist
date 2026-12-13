/**
 * patient-login.js
 * Patient sign-in page: checks the last name and code with the server,
 * then goes to the wait status page
 */

const form = document.getElementById("patient-form");
const message = document.getElementById("message");

// Sign in: check the name and code with the server, then go to the status page
form.addEventListener("submit", async (event) => {
    // Stop the browser's normal form submit
    event.preventDefault();
    message.textContent = "";

    const lastName = document.getElementById("last-name").value.trim();
    const code = document.getElementById("code").value.trim().toUpperCase();

    try {
        const response = await fetch("/api/patient/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lastName: lastName, code: code })
        });
        const data = await response.json();

        // No patient with that name and code
        if (!response.ok) {
            message.textContent = data.error;
            return;
        }

        // Remember who signed in so the status page can keep checking
        sessionStorage.setItem("lastName", lastName);
        sessionStorage.setItem("code", code);
        window.location.href = "/status";
    } catch (err) {
        message.textContent = "Could not reach the server. Try again.";
    }
});