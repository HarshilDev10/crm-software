const mysql = require("mysql2");
require("dotenv").config();

// Remove accidental trailing semicolons or spaces from environment variables
const cleanEnv = (value) => {
  if (typeof value === "string") {
    return value.trim().replace(/;$/, "");
  }
  return value;
};

// Parse Railway / TiDB connection URL if separate MYSQLHOST variables are not provided
function getConnectionSettings() {
  const hostFromEnv = cleanEnv(process.env.MYSQLHOST);
  const userFromEnv = cleanEnv(process.env.MYSQLUSER);
  const passwordFromEnv = cleanEnv(process.env.MYSQLPASSWORD);
  const databaseFromEnv = cleanEnv(process.env.MYSQLDATABASE);
  const portFromEnv = cleanEnv(process.env.MYSQLPORT);

  if (hostFromEnv) {
    return {
      host: hostFromEnv,
      user: userFromEnv,
      password: passwordFromEnv,
      database: databaseFromEnv,
      port: parseInt(portFromEnv || "3306", 10),
    };
  }

  const rawUrl = cleanEnv(
    process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL
  );
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return {
        host: parsed.hostname,
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.replace(/^\//, ""),
        port: parseInt(parsed.port || "3306", 10),
      };
    } catch (error) {
      console.error("Invalid database connection URL:", error.message);
    }
  }

  return {
    host: hostFromEnv,
    user: userFromEnv,
    password: passwordFromEnv,
    database: databaseFromEnv,
    port: parseInt(portFromEnv || "3306", 10),
  };
}

const { host, user, password, database, port } = getConnectionSettings();
const sslFlag = (cleanEnv(process.env.MYSQL_SSL) || "").toLowerCase();

// Enable TLS automatically for TiDB Cloud hosts or when MYSQL_SSL=true
const useSsl =
  sslFlag === "true" ||
  sslFlag === "1" ||
  (sslFlag !== "false" && typeof host === "string" && host.includes("tidbcloud.com"));

const poolConfig = {
  host,
  user,
  password,
  database,
  port,
  waitForConnections: true,
  connectionLimit: process.env.VERCEL ? 5 : 10,
  queueLimit: 0,
  connectTimeout: 10000,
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
