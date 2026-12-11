/**
 * db.js
 * MySQL connection pool for the emergency_waitlist database
 */

const mysql = require("mysql2/promise");

// A pool keeps a few connections open and hands one out per query
const pool = mysql.createPool({
    host: '127.0.0.1',
    port: Number(3306),
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "emergency_waitlist",
    dateStrings: true,
    allowPublicKeyRetrieval: true // for localserver connection
});

module.exports = pool;