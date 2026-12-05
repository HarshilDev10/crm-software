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

// Resolve TLS/SSL configuration safely across TiDB Cloud, Railway MySQL, and local MySQL
function buildSslConfig(dbHost) {
  const sslFlag = (cleanEnv(process.env.MYSQL_SSL) || "").toLowerCase();
  const isTiDb = typeof dbHost === "string" && dbHost.includes("tidbcloud.com");

  if (sslFlag === "false" || sslFlag === "0") {
    return undefined;
  }

  const shouldUseSsl = sslFlag === "true" || sslFlag === "1" || isTiDb;
  if (!shouldUseSsl) {
    return undefined;
  }

  const caValue = cleanEnv(process.env.MYSQL_SSL_CA);
  const rejectFlag = (cleanEnv(process.env.MYSQL_SSL_REJECT_UNAUTHORIZED) || "").toLowerCase();

  // Verify certificates strictly for TiDB Cloud or when a custom CA is supplied;
  // allow self-signed proxy certificates (such as Railway MySQL) unless explicitly required.
  let rejectUnauthorized = isTiDb || Boolean(caValue);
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
const sslConfig = buildSslConfig(host);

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

// Create a reusable MySQL / TiDB connection pool so multiple requests share connections
const pool = mysql.createPool(poolConfig);

// Export the promise-based interface so controllers can use async/await cleanly
const db = pool.promise();

module.exports = db;
