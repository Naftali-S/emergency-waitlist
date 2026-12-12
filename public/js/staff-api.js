/**
 * staff-api.js
 * Shared by the staff pages: the sign-in token, requests that send it,
 * and the Sign out button
 */

const token = sessionStorage.getItem("token");

// No token at all: go straight to sign in
if (!token) {
  window.location.href = "/login";
}

/**
 * Sends a request with the sign-in token in the Authorization header.
 * Goes back to the sign-in page if the token is no longer valid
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

// Sign out: delete the token on the server and in the browser
document.getElementById("sign-out").addEventListener("click", async () => {
  await staffFetch("/api/staff/logout", { method: "POST" });
  sessionStorage.removeItem("token");
  window.location.href = "/login";
});
