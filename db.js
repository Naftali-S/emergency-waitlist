/**
 * db.js
 * MySQL connection pool for the emergency_waitlist database
 */

const mysql = require("mysql2/promise");

// A pool keeps a few connections open and hands one out per query
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: true,
    allowPublicKeyRetrieval: true // needed for MySQL 8's default password login
});

module.exports = pool;