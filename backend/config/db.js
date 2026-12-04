const mysql = require("mysql2");
require("dotenv").config();

// Remove accidental trailing semicolons or spaces from environment variables
const cleanEnv = (value) => {
  if (typeof value === "string") {
    return value.trim().replace(/;$/, "");
  }
  return value;
};

// Create a reusable MySQL connection pool so multiple requests can share connections
const pool = mysql.createPool({
  host: cleanEnv(process.env.MYSQLHOST),
  user: cleanEnv(process.env.MYSQLUSER),
  password: cleanEnv(process.env.MYSQLPASSWORD),
  database: cleanEnv(process.env.MYSQLDATABASE),
  port: parseInt(cleanEnv(process.env.MYSQLPORT) || "3306", 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Export the promise-based interface so controllers can use async/await cleanly
const db = pool.promise();

module.exports = db;

