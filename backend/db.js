const mysql = require("mysql2");
require("dotenv").config({
    path: require("path").resolve(__dirname, ".env"),
});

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
