/**
 * staff-login.js
 * Staff sign-in page: sends the password to the server and saves the token
 */

const form = document.getElementById("login-form");
const message = document.getElementById("message");

// Sign in: send the password and save the token
form.addEventListener("submit", async (event) => {
    // Stop the browser's normal form submit (would reload the page)
    event.preventDefault();
    message.textContent = "";

    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/staff/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: password })
        });
        const data = await response.json();

        // Wrong or missing password
        if (!response.ok) {
            message.textContent = data.error;
            return;
        }

        // Save the token for the other staff pages
        sessionStorage.setItem("token", data.token);
        window.location.href = "/staff";
    } catch (err) {
        message.textContent = "Could not reach the server. Try again.";
    }
});