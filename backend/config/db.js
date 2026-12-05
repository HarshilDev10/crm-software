const mysql = require("mysql2");
require("dotenv").config();

// Remove accidental trailing semicolons or spaces from environment variables
const cleanEnv = (value) => {
  if (typeof value === "string") {
    return value.trim().replace(/;$/, "");
  }
  return value;
};

const host = cleanEnv(process.env.MYSQLHOST);
const port = parseInt(cleanEnv(process.env.MYSQLPORT) || "3306", 10);
const sslFlag = (cleanEnv(process.env.MYSQL_SSL) || "").toLowerCase();

// Enable TLS automatically for TiDB Cloud hosts or when MYSQL_SSL=true,
// while keeping local MySQL connections working without SSL.
const useSsl =
  sslFlag === "true" ||
  sslFlag === "1" ||
  (sslFlag !== "false" && typeof host === "string" && host.includes("tidbcloud.com"));

const poolConfig = {
  host,
  user: cleanEnv(process.env.MYSQLUSER),
  password: cleanEnv(process.env.MYSQLPASSWORD),
  database: cleanEnv(process.env.MYSQLDATABASE),
  port,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
};

if (useSsl) {
  poolConfig.ssl = {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  };
}

// Create a reusable MySQL / TiDB connection pool so multiple requests share connections
const pool = mysql.createPool(poolConfig);

// Export the promise-based interface so controllers can use async/await cleanly
const db = pool.promise();

module.exports = db;

