const fs = require("fs");
const mysql = require("mysql2");
require("dotenv").config();

// Remove accidental trailing semicolons or spaces from environment variables
const cleanEnv = (value) => {
  if (typeof value === "string") {
    return value.trim().replace(/;$/, "");
  }
  return value;
};

// Parse Railway connection URL if separate MYSQLHOST variables are not provided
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
      console.error("Invalid MySQL connection URL:", error.message);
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

// Configure optional SSL for Railway MySQL proxy when MYSQL_SSL=true; keep local MySQL plain
function buildSslConfig() {
  const sslFlag = (cleanEnv(process.env.MYSQL_SSL) || "").toLowerCase();
  if (sslFlag !== "true" && sslFlag !== "1") {
    return undefined;
  }

  const caValue = cleanEnv(process.env.MYSQL_SSL_CA);
  const rejectFlag = (cleanEnv(process.env.MYSQL_SSL_REJECT_UNAUTHORIZED) || "").toLowerCase();

  let rejectUnauthorized = Boolean(caValue);
  if (rejectFlag === "true") rejectUnauthorized = true;
  if (rejectFlag === "false") rejectUnauthorized = false;

  const sslConfig = {
    minVersion: "TLSv1.2",
    rejectUnauthorized,
  };

  if (caValue) {
    sslConfig.ca = caValue.includes("BEGIN CERTIFICATE")
      ? caValue.replace(/\\n/g, "\n")
      : fs.readFileSync(caValue, "utf8");
  }

  return sslConfig;
}

const { host, user, password, database, port } = getConnectionSettings();
const sslConfig = buildSslConfig();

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

if (sslConfig) {
  poolConfig.ssl = sslConfig;
}

// Create a reusable MySQL connection pool for both Railway and local MySQL
const pool = mysql.createPool(poolConfig);

// Export the promise-based interface so controllers can use async/await cleanly
const db = pool.promise();

module.exports = db;
