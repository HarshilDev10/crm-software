// ================== LOAD & VALIDATE ENV ==================
require("dotenv").config();

const hasDbUrl = Boolean(
  process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL
);
const requiredEnvVars = hasDbUrl
  ? ["JWT_SECRET"]
  : ["JWT_SECRET", "MYSQLHOST", "MYSQLUSER", "MYSQLPASSWORD", "MYSQLDATABASE"];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error("CRITICAL ERROR: Missing required environment variables:");
  missingEnvVars.forEach((envVar) => console.error(` - ${envVar}`));
  // Exit locally if unconfigured, but never call process.exit(1) inside Vercel Serverless
  // so diagnostic endpoints can return a clear JSON error instead of FUNCTION_INVOCATION_FAILED.
  if (!process.env.VERCEL) {
    process.exit(1);
  }
}

// ================== IMPORTS ==================
const express = require("express");
const fs = require("fs");
const http = require("http");
const path = require("path");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const db = require("./config/db");
const { getJwtSecret } = require("./middleware/authMiddleware");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const designationRoutes = require("./routes/designationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const leadRoutes = require("./routes/leadRoutes");
const followupRoutes = require("./routes/followupRoutes");
const taskRoutes = require("./routes/taskRoutes");
const projectRoutes = require("./routes/projectRoutes");
const meetingRoutes = require("./routes/meetingRoutes");
const calendarRoutes = require("./routes/calendarRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const communicationRoutes = require("./routes/communicationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// ================== APP & SOCKET.IO SETUP ==================
const app = express();
const httpServer = http.createServer(app);

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://scriptindia-crm.vercel.app",
  "https://crm-software-alpha.vercel.app",
  "http://localhost:5173",
]
  .filter(Boolean)
  .map((origin) => origin.trim().replace(/\/+$/, ""));

// Vercel Serverless does not support persistent WebSocket servers; provide a no-op stub there
const noopIo = {
  emit() {},
  to() {
    return { emit() {} };
  },
};

let io = noopIo;

if (!process.env.VERCEL) {
  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    },
  });

  // Parse cookies from the Socket.io handshake so we can identify the user securely
  function parseCookieHeader(cookieHeader) {
    const cookies = {};
    if (!cookieHeader) return cookies;

    const pairs = cookieHeader.split(";");
    for (const pair of pairs) {
      const index = pair.indexOf("=");
      if (index === -1) continue;
      const key = pair.slice(0, index).trim();
      const value = decodeURIComponent(pair.slice(index + 1).trim());
      cookies[key] = value;
    }
    return cookies;
  }

  // Join user-specific and role-specific Socket.io rooms when a verified client connects
  io.on("connection", (socket) => {
    const cookies = parseCookieHeader(socket.handshake.headers.cookie);
    if (cookies.token) {
      try {
        const decoded = jwt.verify(cookies.token, getJwtSecret());
        socket.user = decoded;
        socket.join(`user_${decoded.id}`);
        socket.join(`role_${decoded.role}`);
      } catch {
        // Allow connection without joining private rooms if token expired
      }
    }

    socket.on("disconnect", () => {
      // Socket.io cleans up room memberships automatically on disconnect
    });
  });
}

// ================== GLOBAL MIDDLEWARE ==================
app.set("trust proxy", 1);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const uploadsDir = path.join(__dirname, "uploads");
if (fs.existsSync(uploadsDir)) {
  app.use("/uploads", express.static(uploadsDir));
}

// Make Socket.io instance available inside every route controller via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ================== HEALTH CHECK ROUTES ==================
app.get("/", (req, res) => {
  res.json({
    status: missingEnvVars.length === 0 ? "ok" : "misconfigured",
    message: "CRM Backend Running",
    missingEnvVars,
  });
});

app.get("/api/test", (req, res) => {
  res.json({ message: "Backend Working", missingEnvVars });
});

app.get("/db-test", async (req, res) => {
  if (missingEnvVars.length > 0) {
    return res.status(500).json({
      error: "Database environment variables are missing",
      missingEnvVars,
    });
  }

  try {
    await db.query("SELECT 1");
    res.json({ success: "Database Connected Successfully!" });
  } catch (error) {
    console.error("DB Test Error:", error.message);
    res.status(500).json({
      error: "Database connection failed",
      code: error.code || null,
      details: error.message,
    });
  }
});

// ================== API ROUTES ==================
app.use("/", authRoutes);
app.use("/", userRoutes);
app.use("/", departmentRoutes);
app.use("/", designationRoutes);
app.use("/", dashboardRoutes);
app.use("/", leadRoutes);
app.use("/", followupRoutes);
app.use("/", taskRoutes);
app.use("/", projectRoutes);
app.use("/", meetingRoutes);
app.use("/", calendarRoutes);
app.use("/", attendanceRoutes);
app.use("/", communicationRoutes);
app.use("/", notificationRoutes);

// ================== ERROR HANDLING ==================
app.use(notFoundHandler);
app.use(errorHandler);

// ================== START SERVER (LOCAL / NODE) & EXPORT (VERCEL SERVERLESS) ==================
const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL && require.main === module) {
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
