const mysql = require("mysql2");

// Dotenv is usually loaded in the main entry point (server.js).
// We include it here as a fallback if this module is used independently.
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    port: process.env.MYSQLPORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

// Use the promise-based wrapper if you prefer async/await in other modules
// const db = pool.promise();

module.exports = pool;
