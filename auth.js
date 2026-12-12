/**
 * auth.js
 * Staff sign-in with one shared password (ADMIN_PASSWORD in .env).
 * A correct password gets a random token. Staff pages send it back on every request
 * in the header  Authorization: Bearer <token>  (like the api-key header from Lecture 9).
 * Tokens are kept in memory, so restarting the server signs everyone out.
 */

const crypto = require("crypto");

const tokens = new Set();

/**
 * Creates a new random token and saves it as signed in
 * @returns {string}
 */
function createToken() {
    const token = crypto.randomUUID();
    tokens.add(token);
    return token;
}

/**
 * Gets the token from the request's Authorization header
 * @param {object} req - Express request
 * @returns {string}
 */
function getToken(req) {
    const header = req.headers.authorization || "";
    return header.replace("Bearer ", "");
}

/**
 * Removes the request's token so it can't be used again
 * @param {object} req - Express request
 */
function deleteToken(req) {
    tokens.delete(getToken(req));
}

/**
 * Middleware that only lets a request through if it has a valid token
 * @param {object} req - Express request
 * @param {object} res - Express response
 * @param {function} next - Runs the next middleware or route
 */
function requireStaff(req, res, next) {
    if (!tokens.has(getToken(req))) {
        return res.status(401).json({ error: "Please sign in" });
    }
    next();
}

module.exports = { createToken, deleteToken, requireStaff };