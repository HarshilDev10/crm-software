<<<<<<< HEAD
// ================== LOAD & VALIDATE ENV ==================
require("dotenv").config();

=======


// ================== LOAD ENV ==================
require("dotenv").config();

// Validation for critical environment variables
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
const requiredEnvVars = [
  "JWT_SECRET",
  "MYSQLHOST",
  "MYSQLUSER",
  "MYSQLPASSWORD",
<<<<<<< HEAD
  "MYSQLDATABASE",
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error("CRITICAL ERROR: Missing required environment variables:");
  missingEnvVars.forEach((envVar) => console.error(` - ${envVar}`));
  process.exit(1);
}

// ================== IMPORTS ==================
const express = require("express");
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
].filter(Boolean);

const io = new Server(httpServer, {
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
    } catch (error) {
      // Allow connection without joining private rooms if token expired
    }
  }

  socket.on("disconnect", () => {
    // Socket.io cleans up room memberships automatically on disconnect
  });
});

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
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Make Socket.io instance available inside every route controller via req.io
=======
  "MYSQLDATABASE"
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error("❌ CRITICAL ERROR: Missing required environment variables:");
  missingEnvVars.forEach(envVar => console.error(`   - ${envVar}`));
  console.error("Please ensure these are set in your deployment dashboard or .env file.");
  process.exit(1);
}

const db = require("./db");
const secretkey = process.env.JWT_SECRET;
const fs = require("fs");

// ================== IMPORTS ==================
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const archiver = require("archiver");
const cors = require("cors");
const axios = require("axios");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cron = require("node-cron");
const twilio = require("twilio");
const nodemailer = require("nodemailer");
const { uploadMultipleToCloudinary } = require("./utils/cloudinaryUpload");

// --- NODEMAILER TRANSPORTER ---
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
console.log("TWILIO SID:", process.env.TWILIO_ACCOUNT_SID);
console.log("TWILIO NUMBER:", process.env.TWILIO_NUMBER);


console.log("TWILIO SID:", process.env.TWILIO_ACCOUNT_SID);
console.log("TWILIO TOKEN LOADED:", !!process.env.TWILIO_AUTH_TOKEN);
console.log("TWILIO NUMBER:", process.env.TWILIO_NUMBER);




const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: [
      process.env.FRONTEND_URL,
      "https://scriptindia-crm.vercel.app", // ✅ VERCEL FRONTEND
      "https://crm-software-alpha.vercel.app",
      "http://localhost:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Attach io to req for use in routes
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
app.use((req, res, next) => {
  req.io = io;
  next();
});

<<<<<<< HEAD
// ================== HEALTH CHECK ROUTES ==================
=======
app.set("trust proxy", 1); // ✅ Must be before any middleware/routes to correctly identify secure protocol
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL,
      "https://scriptindia-crm.vercel.app", // ✅ VERCEL FRONTEND
      "https://crm-software-alpha.vercel.app", // ✅ OTHER VERCEL FRONTEND
      "http://localhost:5173" // ✅ LOCAL TESTING
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// app.use(
//   cors({
//     origin: [
//       "https://crm-software-alpha.vercel.app",
//       "http://localhost:5173"
//     ],
//     credentials: true,
//   })
// );


app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser())



//MY SQL CONNECTION

console.log("ENV CHECK:", {
  host: process.env.MYSQLHOST,
  user: process.env.MYSQLUSER,
  password: process.env.MYSQLPASSWORD,
  db: process.env.MYSQLDATABASE,
  port: process.env.MYSQLPORT
});



>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend Working" });
});

<<<<<<< HEAD
app.get("/db-test", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ success: "Database Connected Successfully!" });
  } catch (error) {
    console.error("DB Test Error:", error.message);
    res.status(500).json({ error: "Database connection failed" });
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
=======

app.get("/monthly/stats", (req, res) => {
  const sql = `
    SELECT 
      YEAR(created_at) AS year,
      MONTH(created_at) AS month_num,
      DATE_FORMAT(created_at, '%b %Y') AS month,
      COUNT(*) AS created,
      SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS in_progress,
      SUM(CASE WHEN status != 'COMPLETED' AND due_date < CURDATE() THEN 1 ELSE 0 END) AS overdue
    FROM tasks
    GROUP BY year, month_num, month
    ORDER BY year, month_num;
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

//MULTER CONFIG - TEMP STORAGE FOR CLOUDINARY
const path = require("path");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { cloudinary } = require("./config/cloudinaryConfig");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "uploads/profile",
    format: async (req, file) => path.extname(file.originalname).substring(1), // Use original extension
    public_id: (req, file) => {
      const userName = req.body.name ? req.body.name.replace(/\s+/g, "_") : "user";
      return userName;
    },
  },
});

const upload = multer({ storage });


const taskTempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const tmpDir = require('os').tmpdir();
    cb(null, tmpDir);
  },
  filename: (req, file, cb) => {
    // Sanitize filename: replace spaces and special chars to avoid path issues
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const uploadTaskFiles = multer({ storage: taskTempStorage });

/* ✅ PROJECT FILE STORAGE (PLATFORM SAFE) */


const uploadProjectFiles = multer({ storage: taskTempStorage });

const uploadProjectReportFiles = multer({ storage: taskTempStorage });

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//REGISTER USERS
app.post("/register", upload.single("image"), async (req, res) => {
  const saltRounds = 10;

  console.log("REQ BODY:", req.body);
  console.log("REQ FILE:", req.file);

  const { name, email, password, department, designation, gender } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Required fields missing" });
  }

  try {
    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ✅ Image path saved in DB
    const imagePath = req.file ? req.file.path : null;

    // ✅ Insert user with image
    const sql = `
      INSERT INTO users 
      (name, email, password, role, department, designation, gender, image)
      VALUES (?, ?, ?, 'user', ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        name,
        email,
        hashedPassword,
        department,
        designation,
        gender,
        imagePath,
      ],
      (err, result) => {
        if (err) {
          console.log("MYSQL ERROR:", err);
          return res.status(500).json({ error: "Failed to register!" });
        }

        res.json({
          success: true,
          message: "Registered Successfully!",
          userId: result.insertId,
          image: imagePath,
        });
      }
    );
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Internal Server Error!" });
  }
});

//TEST ROUTE
app.get("/db-test", (req, res) => {
  db.query("SELECT 1", (err) => {
    if (err) {
      console.log("❌ DB ERROR:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: "✅ Database Connected Successfully!" });
  });
});



// LOGIN USERS
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Server error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = results[0];

    const isMatch = await bcrypt.compare(password, user.password)


    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });

    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      secretkey,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      path: "/",
      maxAge: 24 * 60 * 60 * 1000
    });






    console.log(token)

    // Return exactly what frontend expects
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role   // VERY IMPORTANT
    });
  });
});

// ================== FORGOT PASSWORD FLOW ==================

// 1. SEND OTP
app.post("/forgot-password", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  // Check if user exists
  db.query("SELECT id FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) {
      return res.status(404).json({ message: "User with this email does not exist" });
    }

    const userId = results[0].id;
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Store OTP in database
    db.query(
      "UPDATE users SET reset_otp = ?, otp_expiry = ? WHERE id = ?",
      [otp, expiry, userId],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Send Email
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: "Password Reset OTP - CRM Software",
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2 style="color: #2563eb;">Password Reset Request</h2>
              <p>You requested a password reset for your CRM account. Use the OTP below to proceed:</p>
              <div style="background: #f1f5f9; padding: 15px; border-radius: 8px; font-size: 24px; font-weight: bold; letter-spacing: 5px; text-align: center; margin: 20px 0;">
                ${otp}
              </div>
              <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
              <p style="font-size: 12px; color: #64748b;">This is an automated message, please do not reply.</p>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.error("Email Error:", error);
            return res.status(500).json({ message: "Failed to send OTP email" });
          }
          res.json({ success: true, message: "OTP sent to your email" });
        });
      }
    );
  });
});

// 2. VERIFY OTP
app.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  db.query(
    "SELECT id FROM users WHERE email = ? AND reset_otp = ? AND otp_expiry > NOW()",
    [email, otp],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }
      res.json({ success: true, message: "OTP verified successfully" });
    }
  );
});

// 3. RESET PASSWORD
app.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    // Re-verify OTP to be safe
    db.query(
      "SELECT id FROM users WHERE email = ? AND reset_otp = ? AND otp_expiry > NOW()",
      [email, otp],
      async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
          return res.status(400).json({ message: "Session expired or invalid. Please try again." });
        }

        const userId = results[0].id;
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.query(
          "UPDATE users SET password = ?, reset_otp = NULL, otp_expiry = NULL WHERE id = ?",
          [hashedPassword, userId],
          (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: "Password reset successful! You can now login." });
          }
        );
      }
    );
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//AUTHENTICATION MIDDLEWARE (VERIFY JWT TOKEN)
const verifyToken = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, secretkey);
    req.user = decoded;   // 🔑 USER DATA ATTACHED
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

//ME ROUTE 
app.get("/me", verifyToken, (req, res) => {
  res.json(req.user);
});

//AUTHORIZATION
const authorize = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
};

const syncCalendarEvent = (data, callback) => {
  // ✅ Validate event_type against allowed ENUM values
  const validEventTypes = ['meeting', 'task', 'followup', 'reminder', 'project'];
  const eventType = (data.event_type || "").toLowerCase();

  if (!validEventTypes.includes(eventType)) {
    const error = new Error(`Invalid event_type: '${eventType}'. Must be one of: ${validEventTypes.join(', ')}`);
    console.error("❌ Calendar Sync Validation Error:", error.message);
    if (callback) callback(error);
    return;
  }

  console.log("📅 Attempting to sync calendar event:", {
    title: data.title,
    start_datetime: data.start_datetime,
    event_type: eventType,
    user_id: data.user_id,
    reference_id: data.reference_id,
    reference_type: data.reference_type
  });

  const sql = `
    INSERT INTO calendar_events
    (title, start_datetime, end_datetime, event_type,
     priority, user_id, reference_id, reference_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    data.title,
    data.start_datetime,
    data.end_datetime || data.start_datetime,
    eventType,
    (data.priority || "").toLowerCase() || null,
    data.user_id,
    data.reference_id,
    data.reference_type
  ], (err, result) => {
    if (err) {
      console.error("❌ Calendar Sync Error:", err);
      console.error("Failed data:", data);
    } else {
      console.log("✅ Calendar event created successfully! Event ID:", result.insertId);
    }
    if (callback) callback(err, result);
  });
};

const addNotification = (data, io) => {
  const { user_id, title, message, reference_type, reference_id } = data;

  if (!user_id) return;

  const sql = `
    INSERT INTO notifications 
    (user_id, title, message, status, reference_type, reference_id)
    VALUES (?, ?, ?, 'UNREAD', ?, ?)
  `;

  db.query(sql, [user_id, title, message, reference_type, reference_id], (err, result) => {
    if (err) {
      console.error("❌ Notification Error:", err);
    } else {
      console.log(`🔔 Notification persisted for user ${user_id}`);
      if (io) {
        io.emit("notification:new", {
          id: result.insertId,
          user_id,
          title,
          message,
          reference_type,
          reference_id,
          status: 'UNREAD',
          created_at: new Date()
        });
      }
    }
  });
};




/* ================= LIVE SMS ROUTE ================= */
app.post("/sms/send", verifyToken, async (req, res) => {
  try {
    let { phone, message, lead_name } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: "phone and message required" });
    }

    // ✅ FORCE phone to string
    phone = String(phone).trim();

    const to = phone.startsWith("+") ? phone : `+${phone}`;

    const sms = await client.messages.create({
      to,
      from: process.env.TWILIO_NUMBER,
      body: message
    });

    // Store SMS log with status "sent" (Twilio returns "queued" initially; we record accepted/sent)
    const sql = `
      INSERT INTO sms_logs (user_id, phone, message, twilio_sid, status, lead_name)
      VALUES (?, ?, ?, ?, 'sent', ?)
    `;

    db.query(
      sql,
      [req.user.id, to, message, sms.sid, lead_name],
      (err) => {
        if (err) console.error("SMS LOG ERROR:", err);
      }
    );

    res.json({ success: true, sid: sms.sid });

  } catch (err) {
    console.error("❌ SMS ERROR:", err);

    // Log failed send so it appears in SMS history (use req.body; "to" is not in scope in catch)
    const failSql = `
      INSERT INTO sms_logs (user_id, phone, message, twilio_sid, status, lead_name)
      VALUES (?, ?, ?, 'Wrong Contact Format', 'failed', ?)
    `;
    const failPhone = req.body.phone != null ? String(req.body.phone).trim() : '';
    const failTo = failPhone ? (failPhone.startsWith("+") ? failPhone : `+${failPhone}`) : '';
    const failMessage = req.body.message != null ? req.body.message : '';
    const failLeadName = req.body.lead_name != null ? req.body.lead_name : '';
    db.query(
      failSql,
      [req.user.id, failTo, failMessage, failLeadName],
      (logErr) => {
        if (logErr) console.error("SMS FAIL LOG ERROR:", logErr);
      }
    );

    res.status(500).json({ error: err.message });
  }
});

//SMS HISTORY (user - own logs only)
app.get('/sms/history', verifyToken, async (req, res) => {

  const userId = req.user.id;

  const sql = 'SELECT * FROM sms_logs where user_id = ? ORDER BY created_at DESC'

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).json({ error: 'Error fetching sms data!' })
    }
    res.json(result)
  })


})

// ADMIN: All users' SMS history (for admin panel)
app.get('/admin/sms/history', verifyToken, authorize('admin'), (req, res) => {
  const sql = `
    SELECT s.*, u.name AS user_name
    FROM sms_logs s
    LEFT JOIN users u ON s.user_id = u.id
    ORDER BY s.created_at DESC
  `;
  db.query(sql, (err, result) => {
    if (err) {
      console.error('Admin SMS history error:', err);
      return res.status(500).json({ error: 'Error fetching SMS history' });
    }
    res.json(result);
  });
});

//LOGOUT 
app.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });


  return res.status(200).json({ success: true });
});






//GET ALL USERS
app.get('/users', verifyToken, (req, res) => {
  const sql = "Select * from users where role != 'admin'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching users data!' })
    }
    res.json(result)
  })
})

//GET USER BY ID
app.get('/users/:id', (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = "SELECT * FROM users where id = ?"

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching user!' })
    }
    res.json(result)
  })
})

// UPDATE USER
app.put("/users/:id",
  verifyToken,
  authorize("admin"),
  upload.single("image"),
  (req, res) => {

    const { name, department, designation, gender } = req.body;

    const imagePath = req.file
      ? req.file.path
      : null;

    let sql =
      "UPDATE users SET name=?, department=?, designation=?, gender=?";

    let params = [name, department, designation, gender];

    if (imagePath) {
      sql += ", image=?";
      params.push(imagePath);
    }

    sql += " WHERE id=?";
    params.push(req.params.id);

    db.query(sql, params, (err) => {
      if (err) return res.status(500).json({ error: "Update failed" });
      res.json({ success: true });
    });
  }
);



//ADD USER
app.post('/users/add', verifyToken, authorize('admin'), (req, res) => {
  const sql = "INSERT INTO users (image,name,email,password,role,created_at,department,designation,gender) VALUES (?,?,?,?,'user',?,?,?,?);"

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error Adding user!' })
    }
    res.json(result)
  })
})

//GET DEPARTMENT FOR USER
app.get('/departments', (req, res) => {
  const sql = "SELECT name,department_id from departments;";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching departments!' })
    }
    res.json(result)
  })
})

//GET DEP WISE DESIGNATION
app.get("/designations/:id", (req, res) => {
  const { id: taskIdInParams } = req.params;
  const sql = "SELECT id,name FROM designations WHERE department_id = ?";
  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to load designations" });
    res.json(result);
  });
});

//DELETE USER
app.delete(
  "/admin/users/:id",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { id: taskIdInParams } = req.params;

    const sql = "DELETE FROM users WHERE id = ?";

    db.query(sql, [taskIdInParams], (err, result) => {
      if (err) {
        return res.status(500).json({ success: false });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false });
      }

      res.json({ success: true });
    });
  }
);



//-------------------------
// ADMIN DASHBOARD
//-------------------------

//GET LEADS TODAY
app.get("/leads/today", verifyToken, authorize('admin'), (req, res) => {
  const today = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().split("T")[0];

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE DATE(created_at) = ?";

  db.query(sql, [today], (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load today's leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET LEADS TODAY DATA
app.get(
  "/leads/data/today",
  verifyToken,
  (req, res) => {
    const sql = `
      SELECT *
      FROM leads
      WHERE created_at >= CURDATE()
        AND created_at < CURDATE() + INTERVAL 1 DAY
    `;

    db.query(sql, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to load data!" });
      }
      res.json(result);
    });
  }
);



//GET CONVERTED LEADS 
app.get("/leads/converted", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'CONVERTED'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load converted leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET CONVERTED LEADS DATA 
app.get(
  "/leads/data/converted",
  verifyToken,
  (req, res) => {
    const sql = `
      SELECT *
      FROM leads
      WHERE lead_status = 'CONVERTED';
    `;

    db.query(sql, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to load data!" });
      }
      res.json(result);
    });
  }
);

//GET LOST LEADS
app.get("/leads/lost", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'LOST'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load lost leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET LOST LEADS DATA
app.get(
  "/leads/data/lost",
  verifyToken,
  (req, res) => {
    const sql = `
      SELECT *
      FROM leads
      WHERE lead_status = 'LOST';
    `;

    db.query(sql, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to load data!" });
      }
      res.json(result);
    });
  }
);

//GET PENDING LEADS
app.get("/leads/pending", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status IN ('IN_PROGRESS','FOLLOW_UP','NEW')";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load pending leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET TOTAL LEADS
app.get("/leads/total", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load total leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET TOTAL LEADS IN CURRENT MONTH
app.get("/leads/monthly/total", verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT COUNT(*) AS total FROM leads WHERE MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE())";
  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load monthly leads" });
    }
    res.json({ total: result[0].total });
  });
});


//GET TOTAL DEPARTMENTS
app.get("/departments/total", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM departments";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load departments !" });
    }
    res.json({ total: result[0].total });
  });
});

//GET TOTAL DESIGNATIONS

app.get("/designations/sumup/total", verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM designations";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load total designations!" });
    }
    res.json({ total: result[0].total });
  });
});

//GET RECENT LEADS DATA
app.get("/leads/recent", verifyToken, authorize('admin'), (req, res) => {

  const sql = 'SELECT * FROM leads ORDER BY id DESC LIMIT 3'

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Failed to load recent leads!' })
    }
    res.json(result)
  })
})

//GET LEADS INCREASE PERCENTAGE 
app.get('/leads/percentage', verifyToken, authorize('admin'), (req, res) => {
  const today = new Date();
  const lastWeek = new Date(today);
  lastWeek.setDate(today.getDate() - 7);

  const formattedDate = lastWeek.toISOString().split("T")[0];

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE DATE(created_at) = ?";

  db.query(sql, [formattedDate], (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to fetch last week leads!" });
    }
    res.json({ total: result[0].total });
  });
});

//GET CONVERTED LEADS PERCENTAGE
app.get("/leads/converted_percentage", verifyToken, authorize('admin'), (req, res) => {
  const today = new Date();
  const lastWeek = new Date(today);
  lastWeek.setDate(today.getDate() - 7);

  const formattedDate = lastWeek.toISOString().split("T")[0];

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'CONVERTED' AND DATE(created_at) = ?";

  db.query(sql, [formattedDate], (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to fetch converted last week" });
    }
    res.json({ total: result[0].total });
  });
});

//GET LOST LEADS PERCENTAGE
app.get("/leads/lost_percentage", verifyToken, authorize('admin'), (req, res) => {
  const today = new Date();
  const lastWeek = new Date(today);
  lastWeek.setDate(today.getDate() - 7);

  const formatted = lastWeek.toISOString().split("T")[0];

  const sql = `
        SELECT COUNT(*) AS total 
        FROM leads 
        WHERE lead_status = 'LOST'
        AND DATE(created_at) = ?
    `;

  db.query(sql, [formatted], (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to fetch lost leads last week" });
    }
    res.json({ total: result[0].total });
  });
});




// //TOTAL COUNTS
// app.get('/admin/counts', (req, res) => {
//   db.query("SELECT COUNT(*) AS total FROM contacts", (err, data) => {
//     if (err) {
//       console.log(err);
//       return res.status(500).json({ error: 'Database Error!' });
//     }

//     res.json({ total: data[0].total });
//   });
// });

//------------------------
// CONTACTS
//------------------------

//GET ALL CONTACTS
app.get('/admin/contacts', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT * FROM contacts ORDER BY created_at DESC";

  db.query(sql, (err, data) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Database Error!' })
    }
    res.json(data);
  })
})

//ADD NEW CONTACT
app.post('/admin/contacts', verifyToken, authorize('admin'), (req, res) => {
  const { name, email, phone, company, status } = req.body;

  const sql = "INSERT INTO contacts (name,email,phone,company,status) Values (?,?,?,?,?)";

  db.query(sql, [name, email, phone, company, status], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Database Error!" })
    }
    res.json({
      id: result.insertId,
      name,
      email,
      phone,
      company,
      status,
    })
  })
})

//DELETE A CONTACT
app.delete('/admin/contacts/:id', verifyToken, authorize('admin'), (req, res) => {
  const sql = "DELETE FROM contacts WHERE id = ?"

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log('Delete Error :', err)
      return res.status(500).json({ error: 'Failed to delete!' })
    }
    res.json({ message: 'Contact Deleted Successfully!' })
  })
})

//-------------------------
//DEPARTMENTS
//-------------------------

//GET ALL DEPARTMENTS
app.get("/admins/departments", verifyToken, (req, res) => {
  const sql = `
    SELECT 
      d.department_id,
      d.name,
      d.description,
      d.status,
      d.created_at,
      d.updated_at,
      COUNT(u.id) AS employee_count
    FROM departments d
    LEFT JOIN users u 
      ON u.department = d.department_id
    GROUP BY d.department_id
    ORDER BY d.department_id ASC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Error loading departments:", err);
      return res.status(500).json({ error: "Failed to load departments!" });
    }
    res.status(200).json(result);
  });
});


//ADD NEW DEPARTMENT
app.post("/admins/departments", verifyToken, authorize('admin'), (req, res) => {
  const { name, description, status } = req.body;

  const sql = "INSERT into departments (name,description,status) Values (?,?,?)";

  db.query(sql, [name, description, status], (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Failed to add department!' })
    }
    res.json({
      name,
      description,
      status
    })
  })

})

//EDIT DEPARTMENT
app.put("/admins/departments/:id", verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { name, description, status } = req.body;

  const sql = `UPDATE departments 
                 SET name = ?, description = ?, status = ?
                 WHERE department_id = ?`;

  db.query(sql, [name, description, status, taskIdInParams], (err, result) => {
    if (err) {
      console.log("Error updating department:", err);
      return res.status(500).json({ error: "Failed to update department!" });
    }

    res.json({
      message: "Department Updated Successfully!",
      id: taskIdInParams,
      name,
      description,
      status
    });
  });
});

//DELETE DEPARTMENT
app.delete('/admins/departments/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = "DELETE FROM departments where department_id=?"

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log("Error Deleting Department", err)
      return res.status(500).json({ message: 'Failed to Delete department!' })
    }
    res.json({ message: "Department Deleted Successfully!" })
  })
})

//-----------------------
//DESIGNATIONS
//-----------------------

//GET ALL DESIGNATIONS
app.get("/admins/designations", verifyToken, authorize('admin'), (req, res) => {
  const sql = `SELECT 
    d.id,
    d.name,
    d.department_id,
    d.status,
    d.created_at,
    d.updated_at,
    COUNT(u.id) AS employee_count
    FROM designations d
    LEFT JOIN users u
    ON u.designation = d.id
    GROUP BY d.id
    ORDER BY d.id ASC`;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Error loading designations:", err);
      return res.status(500).json({ error: "Failed to load designations!" });
    }
    res.status(200).json(result);
  });
});

//ADD NEW DESIGNATION
app.post("/admins/designations", verifyToken, authorize('admin'), (req, res) => {
  const { name, department_id, status } = req.body;

  const sql = "INSERT into designations (name,department_id,status) Values (?,?,?)";

  db.query(sql, [name, department_id, status], (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Failed to add designations!' })
    }
    res.json({
      name,
      department_id,
      status
    })
  })

})

//EDIT DEPARTMENT
app.put("/admins/designations/:id", verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { name, department_id, status } = req.body;

  const sql = `UPDATE designations 
                 SET name = ?, department_id = ?, status = ?
                 WHERE id = ?`;

  db.query(sql, [name, department_id, status, taskIdInParams], (err, result) => {
    if (err) {
      console.log("Error updating designations:", err);
      return res.status(500).json({ error: "Failed to update designations!" });
    }

    res.json({
      message: "Designation Updated Successfully!",
      id: taskIdInParams,
      name,
      department_id,
      status
    });
  });
});

//DELETE DEPARTMENT
app.delete('/admins/designations/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = "DELETE FROM designations where id=?"

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log("Error Deleting Designation", err)
      return res.status(500).json({ message: 'Failed to Delete designation!' })
    }
    res.json({ message: "Designation Deleted Successfully!" })
  })
})

//-----------------------------
//LEADS
//-----------------------------


//GET ALL LEADS
app.get('/leads', verifyToken, (req, res) => {
  const sql = `
    SELECT 
      l.*, 
      u.name AS assigned_user_name
    FROM leads l
    LEFT JOIN users u
      ON l.assigned_to = u.id 
      AND u.role = 'user'
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log('Error Fetching Data!', err);
      return res.status(500).json({ error: 'Error Fetching Data!' });
    }
    res.status(200).json(result);
  });
});


//ADD NEW LEAD
app.post('/leads', verifyToken, authorize('admin'), (req, res) => {
  const { name, company, email, phone, lead_source, lead_status, priority, description } = req.body;

  const sql = 'INSERT into leads (name,company,email,phone,lead_source,lead_status,priority,description) VALUES (?,?,?,?,?,?,?,?)';

  db.query(sql, [name, company, email, phone, lead_source, lead_status, priority, description], (err, result) => {
    if (err) {
      console.log('Error Adding Lead :', err)
      return res.status(500).json({ error: 'Error Adding Leads!' })
    }
    // ✅ Emit socket event for real-time updates
    req.io.emit("lead:created", {
      type: "created",
      data: {
        id: result.insertId,
        name,
        company,
        email,
        phone,
        lead_source,
        lead_status,
        priority,
        description
      },
      timestamp: new Date().toISOString()
    });

    res.json({
      name,
      company,
      email,
      phone,
      lead_source,
      lead_status,
      priority,
      description,
    })
  })

})

//EDIT LEADS
app.put("/leads/:id", verifyToken, authorize("admin"), (req, res) => {
  const { id: taskIdInParams } = req.params;

  let {
    name,
    company,
    email,
    phone,
    lead_source,
    lead_status,
    priority,
    description,
    assigned_to,
  } = req.body;

  if (assigned_to === "" || assigned_to === undefined) {
    assigned_to = null;
  }

  const sql = `
    UPDATE leads 
    SET name=?, company=?, email=?, phone=?, lead_source=?,
        lead_status=?, priority=?, description=?, assigned_to=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      name,
      company,
      email,
      phone,
      lead_source,
      lead_status,
      priority,
      description,
      assigned_to,
      taskIdInParams,
    ],
    (err, result) => {
      if (err) {
        console.log("Error updating leads:", err);
        return res.status(500).json({ error: err.message });
      }

      // ✅ Emit socket event for real-time updates
      req.io.emit("lead:updated", {
        type: "updated",
        data: {
          taskIdInParams,
          name,
          company,
          email,
          phone,
          lead_source,
          lead_status,
          priority,
          description,
          assigned_to
        },
        userId: assigned_to,
        timestamp: new Date().toISOString()
      });

      res.json({
        message: "Lead Updated Successfully!",
      });
    }
  );
});


//DELETE A LEAD
app.delete('/leads/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = 'DELETE FROM leads WHERE id = ?';

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log('Delete Error : ', err)
      return res.status(500).json({ error: 'Error Deleting Lead!' })
    }
    // ✅ Emit socket event for real-time updates
    req.io.emit("lead:deleted", {
      type: "deleted",
      id: taskIdInParams,
      timestamp: new Date().toISOString()
    });

    res.json({
      message: 'Lead Deleted Successfully!'
    })
  })
})

//DELETE MULTIPLE LEADS
app.post("/leads/delete_many", verifyToken, authorize('admin'), (req, res) => {
  const { ids } = req.body; // array of IDs

  if (!ids || ids.length === 0) {
    return res.status(400).json({ error: "No IDs provided" });
  }

  const sql = `DELETE FROM leads WHERE id IN (${ids.map(() => "?").join(",")})`;

  db.query(sql, ids, (err, result) => {
    if (err) {
      console.log("Error deleting multiple leads:", err);
      return res.status(500).json({ error: "Failed to delete leads" });
    }
    // ✅ Emit socket event for real-time updates
    req.io.emit("lead:deleted", {
      type: "deleted",
      ids: ids,
      timestamp: new Date().toISOString()
    });

    res.json({ message: "Deleted successfully", deleted: result.affectedRows });
  });
});

//UPDATE ASSIGNED_TO LEADS
app.put("/leads/assign/:id", verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;

  const { assigned_to } = req.body;

  const sql = 'UPDATE leads SET assigned_to = ? WHERE id = ?'

  db.query(sql, [assigned_to, taskIdInParams], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Assignment Error!' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Lead not found!' });
    }

    // ✅ Notification: Notify the assigned user
    addNotification({
      user_id: assigned_to,
      title: "New Lead Assigned",
      message: `You have been assigned a new lead: ID #${taskIdInParams}`,
      reference_type: "LEAD",
      reference_id: taskIdInParams
    }, req.io);

    // ✅ Emit socket event
    req.io.emit("lead:assigned", {
      type: "assigned",
      data: {
        id: taskIdInParams,
        assigned_to: assigned_to
      },
      userId: assigned_to,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, message: 'Lead assigned successfully' });
  });
})

// ---------------------
// FOLLOW UPS
// ---------------------
app.post("/leads/followups", verifyToken, (req, res) => {
  const {
    lead_id,
    lead_name,
    company,
    followup_type,
    assigned_to,
    followup_date,
    next_followup_date,
    notes,
    lead_status,
  } = req.body;

  // ✅ SANITIZE INPUTS: Convert undefined or empty strings to null for the database
  const values = [
    lead_id || null,
    lead_name || null,
    company || null,
    followup_type || null,
    assigned_to || null,
    followup_date || null,
    next_followup_date || null, // If empty string, convert to null for DATE/DATETIME columns
    notes || null,
    lead_status || null
  ].map(val => (val === "" ? null : val));

  const sql = `INSERT INTO followups (lead_id, lead_name, company, followup_type, assigned_to, followup_date, next_followup_date, notes, lead_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, values, (err) => {
    if (err) {
      console.error("❌ FOLLOW-UP ERROR:", err);
      return res.status(500).json({
        error: "Database error saving follow-up",
        details: err.message
      });
    }

    // ✅ Sync Next Follow-up to Calendar
    if (next_followup_date) {
      syncCalendarEvent({
        title: `Follow-up: ${lead_name || 'Lead'}`,
        start_datetime: next_followup_date,
        event_type: 'FOLLOWUP',
        user_id: assigned_to || req.user.id,
        reference_id: lead_id,
        reference_type: 'leads',
        status: 'SCHEDULED'
      });
    }

    // ✅ Emit socket events
    req.io.emit("followup:created", {
      type: "created",
      data: {
        lead_id,
        lead_name,
        company,
        followup_type,
        assigned_to,
        followup_date,
        next_followup_date,
        notes,
        lead_status
      },
      userId: assigned_to,
      timestamp: new Date().toISOString()
    });

    if (lead_status) {
      req.io.emit("lead:updated", {
        type: "updated",
        data: { id: lead_id, lead_status },
        userId: assigned_to,
        timestamp: new Date().toISOString()
      });
    }

    res.json({ success: true });
  });
});


//GET ALL FOLLOWUPS
app.get('/admin/followups', (req, res) => {
  const sql = "SELECT followups.*,users.name As assigned_user_name FROM followups LEFT JOIN users ON followups.assigned_to = users.id "

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching data!' })
    }
    res.json(result)
  })
})

//REQUEST FOLLOW UP MESSAGE
app.post(
  "/admin/followups/request",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { followup_id, assigned_to } = req.body;
    const requesterId = req.user.id;

    if (!followup_id || !assigned_to) {
      return res.status(400).json({
        error: "followup_id and assigned_to are required"
      });
    }

    // 1️⃣ Get followup + lead
    const followupSql = `
      SELECT f.lead_id, l.name AS lead_name
      FROM followups f
      JOIN leads l ON l.id = f.lead_id
      WHERE f.id = ?
    `;

    db.query(followupSql, [followup_id], (err, followupResult) => {
      if (err || followupResult.length === 0) {
        return res.status(404).json({ error: "Followup not found" });
      }

      const { lead_id, lead_name } = followupResult[0];

      // 2️⃣ Get requester name
      db.query(
        "SELECT name FROM users WHERE id = ?",
        [requesterId],
        (err, userResult) => {
          if (err || userResult.length === 0) {
            return res.status(404).json({ error: "User not found" });
          }

          const requesterName = userResult[0].name;
          const message = `${requesterName} requested a follow-up on lead ${lead_name}`;

          // 3️⃣ Insert followup request (WITH assigned_to)
          const insertSql = `
            INSERT INTO followup_requests
            (followup_id, lead_id, requested_by, assigned_to, message)
            VALUES (?, ?, ?, ?, ?)
          `;

          db.query(
            insertSql,
            [followup_id, lead_id, requesterId, assigned_to, message],
            (err) => {
              if (err) {
                console.error(err);
                return res.status(500).json({ error: "Insert failed" });
              }

              // 4️⃣ Notify assigned user immediately
              addNotification({
                user_id: assigned_to,
                title: "Follow-up Request",
                message: message,
                reference_type: "FOLLOWUP",
                reference_id: followup_id
              }, req.io);


              res.json({ success: true });
            }
          );
        }
      );
    });
  }
);




//----------------------
// TASKS
//----------------------

//GET TOTAL TASKS
app.get('/tasks/total', verifyToken, authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM tasks";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching total tasks!' })
    }
    res.json({ total: result[0].total })
  })
})

//GET COMPLETED TASKS
app.get('/tasks/completed', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT COUNT(*) As completed FROM tasks WHERE status = 'COMPLETED';"

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching completed tasks!' })
    }
    res.json({ completed: result[0].completed })
  })
})

//GET IN_PROGRESS TASKS
app.get('/tasks/in_progress', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT COUNT(*) As in_progress FROM tasks WHERE status = 'IN_PROGRESS';"

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching completed tasks!' })
    }
    res.json({ in_progress: result[0].in_progress })
  })
})

//GET OVERDUE TASKS
app.get('/tasks/overdues', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT COUNT(*) As overdue FROM tasks WHERE due_date < CURDATE() AND status != 'COMPLETED'; "

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching overdue tasks!' })
    }
    res.json({ overdue: result[0].overdue })
  })
})

//GET TO DO TASKS
app.get('/tasks', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT * FROM tasks WHERE status = 'TO_DO';"

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching task!' })
    }
    res.json(result)
  })
})

//GET IN_PROGRESS TASK DATA
app.get('/tasks/inProgress', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT * FROM tasks WHERE status = 'IN_PROGRESS' "

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching in_progress task!' })
    }
    res.json(result)
  })

})

//GET COMPLETED TASK DATA
app.get('/tasks/completedData', verifyToken, authorize('admin'), (req, res) => {
  const sql = "SELECT * FROM tasks WHERE status = 'COMPLETED' "

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching completed task!' })
    }
    res.json(result)
  })

})
//GET TASK BY ID
app.get("/tasks/:id", verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = "SELECT * FROM tasks WHERE id = ?";

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.error("Error fetching task:", err);
      return res.status(500).json({ error: "Failed to fetch task" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(result[0]);
  });
});

//GET TASK BY USERID
app.get("/user/tasks", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT *
    FROM tasks
    WHERE assigned_to = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }

    res.json(results);
  });
});

// DOWNLOAD ALL TASK FILES (ZIP)
app.get("/tasks/download-all/:taskId", verifyToken, async (req, res) => {
  const { taskId } = req.params;

  try {
    const sql = "SELECT * FROM tasks WHERE id = ?";
    db.query(sql, [taskId], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Task not found" });
      }

      const task = result[0];
      const taskTitle = task.title || "task";
      const safeTaskTitle = taskTitle.replace(/[^a-z0-9]/gi, "_").toLowerCase();

      let files = [];
      try {
        files = (typeof task.attachments === "string")
          ? JSON.parse(task.attachments || "[]")
          : (task.attachments || []);
      } catch (e) {
        files = [];
      }

      if (files.length === 0) {
        return res.status(400).json({ error: "No files to download" });
      }

      const archive = archiver("zip", { zlib: { level: 9 } });
      res.attachment(`${safeTaskTitle}.zip`);
      archive.pipe(res);

      for (const filePath of files) {
        const cleanFilename = path.basename(filePath);
        await addFileToArchive(archive, filePath, cleanFilename);
      }

      archive.finalize();
    });
  } catch (error) {
    console.error("ZIP Error:", error);
    res.status(500).json({ error: "Failed to create zip" });
  }
});

// Helper to search for a file recursively in a directory
const searchInFolders = (baseDir, targetFilename) => {
  if (!fs.existsSync(baseDir)) return null;
  const items = fs.readdirSync(baseDir);
  for (const item of items) {
    const fullPath = path.join(baseDir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      const result = searchInFolders(fullPath, targetFilename);
      if (result) return result;
    } else if (item === targetFilename || item === targetFilename.replace(/^\d+_/, "")) {
      return fullPath;
    }
  }
  return null;
};

// Helper to add remote/local file to archive
const addFileToArchive = async (archive, filePath, cleanFilename) => {
  if (filePath.startsWith("http")) {
    try {
      const response = await axios.get(filePath, { responseType: "stream" });
      archive.append(response.data, { name: cleanFilename });
    } catch (err) {
      console.error(`Failed to fetch remote file: ${filePath}`, err.message);
    }
  } else {
    let relPath = filePath;
    if (relPath.startsWith("/uploads/")) {
      relPath = relPath.replace("/uploads/", "");
    }
    const fullPath = path.join(__dirname, "uploads", relPath);

    if (fs.existsSync(fullPath)) {
      archive.file(fullPath, { name: cleanFilename });
    } else {
      const uploadsDir = path.join(__dirname, "uploads");
      const foundPath = searchInFolders(uploadsDir, cleanFilename);
      if (foundPath) {
        archive.file(foundPath, { name: cleanFilename });
      }
    }
  }
};

// DOWNLOAD TASK FILE
app.get("/tasks/download/:filename", verifyToken, (req, res) => {
  const { filename } = req.params;

  // If filename is a URL, redirect to it
  if (filename.startsWith("http")) {
    return res.redirect(filename);
  }

  const uploadsDir = path.join(__dirname, "uploads");
  const foundPath = searchInFolders(uploadsDir, filename);

  if (foundPath) {
    res.download(foundPath);
  } else {
    // Check D drive fallback if applicable
    const dDrivePath = path.join("D:/project_uploads/tasks", filename);
    const dDriveStripped = path.join("D:/project_uploads/tasks", filename.replace(/^\d+_/, ""));

    if (fs.existsSync(dDrivePath)) {
      res.download(dDrivePath);
    } else if (fs.existsSync(dDriveStripped)) {
      res.download(dDriveStripped);
    } else {
      res.status(404).json({ error: "File not found across nested directories" });
    }
  }
});



//ADD NEW TASK
app.post(
  "/tasks/add",
  verifyToken,
  authorize("admin"),
  uploadTaskFiles.array("attachments", 5),
  async (req, res) => {
    try {
      const userId = req.user.id;

      const {
        title,
        description,
        status = "TO_DO",
        priority = "MEDIUM",
        due_date,
        assigned_to,
      } = req.body;

      if (!title || !due_date) {
        return res.status(400).json({ error: "Title and due date required" });
      }

      // ✅ Upload temp files to Cloudinary manually (supports ALL file types)
      const attachments = [];
      if (req.files && req.files.length > 0) {
        const taskFolder = `uploads/tasks/${(title || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
        for (const file of req.files) {
          try {
            console.log("📤 Uploading to Cloudinary:", file.path, "| Original:", file.originalname);
            const safeName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '_');
            const result = await cloudinary.uploader.upload(file.path, {
              resource_type: "auto",
              folder: taskFolder,
              public_id: `${Date.now()}_${safeName}`,
            });
            console.log("✅ Cloudinary upload success:", result.secure_url);
            attachments.push(result.secure_url);
          } catch (uploadErr) {
            console.error("❌ Cloudinary upload error for file:", file.originalname, uploadErr?.message || uploadErr);
          } finally {
            // Clean up temp file
            if (fs.existsSync(file.path)) {
              fs.unlinkSync(file.path);
            }
          }
        }
      }

      const sql = `
        INSERT INTO tasks
        (title, description, status, priority, due_date, assigned_to, attachments)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          title,
          description,
          status,
          priority,
          due_date,
          assigned_to || null,
          JSON.stringify(attachments),
        ],
        (err, result) => {
          if (err) {
            console.error("❌ Task Insert Error:", JSON.stringify(err, null, 2));
            console.error("SQL Error Code:", err.code, "| Message:", err.sqlMessage || err.message);
            return res.status(500).json({ error: "Failed to create task", detail: err.sqlMessage || err.message });
          }

          const taskId = result.insertId;

          // ✅ Sync to Calendar
          syncCalendarEvent({
            title: `Task: ${title}`,
            start_datetime: due_date,
            end_datetime: due_date,
            event_type: "task",
            priority: priority,
            user_id: assigned_to || userId,
            reference_id: taskId,
            reference_type: "tasks"
          });

          // ✅ Emit socket event for real-time updates
          req.io.emit("task:created", {
            type: "created",
            data: {
              id: taskId,
              title,
              description,
              status,
              priority,
              due_date,
              assigned_to,
              attachments
            },
            userId: assigned_to,
            timestamp: new Date().toISOString()
          });

          // ✅ Notification: Notify the assigned user
          if (assigned_to) {
            addNotification({
              user_id: assigned_to,
              title: "New Task Assigned",
              message: `Task: "${title}" has been assigned to you.`,
              reference_type: "TASK",
              reference_id: taskId
            }, req.io);
          }

          res.json({
            success: true,
            message: "Task added successfully",
            taskId,
            attachments,
          });
        }
      );
    } catch (err) {
      console.error("TASK ADD ROUTE ERROR:", err);
      return res.status(500).json({ error: "Failed to create task" });
    }
  }
);


//EDIT TASK 
app.put(
  "/tasks/edit/:id",
  verifyToken,
  authorize("admin"),
  uploadTaskFiles.array("attachments", 5),
  async (req, res) => {
    const { id: taskIdInParams } = req.params;

    const {
      title,
      description,
      status,
      priority,
      due_date,
      assigned_to,
    } = req.body;

    try {
      // ✅ Upload new files to Cloudinary manually
      const newAttachments = [];
      if (req.files && req.files.length > 0) {
        const taskFolder = `uploads/tasks/${(title || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
        for (const file of req.files) {
          try {
            console.log("📤 Uploading to Cloudinary (edit):", file.path, "| Original:", file.originalname);
            const safeName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '_');
            const result = await cloudinary.uploader.upload(file.path, {
              resource_type: "auto",
              folder: taskFolder,
              public_id: `${Date.now()}_${safeName}`,
            });
            console.log("✅ Cloudinary upload success (edit):", result.secure_url);
            newAttachments.push(result.secure_url);
          } catch (uploadErr) {
            console.error("❌ Cloudinary upload error for file:", file.originalname, uploadErr?.message || uploadErr);
          } finally {
            if (fs.existsSync(file.path)) {
              fs.unlinkSync(file.path);
            }
          }
        }
      }

      const existingAttachments = JSON.parse(req.body.existingAttachments || "[]");
      const taskEditAttachments = [...existingAttachments, ...newAttachments];
      const attachmentsJson = JSON.stringify(taskEditAttachments);

      /* ✅ SQL Update */
      let sql = `
      UPDATE tasks
      SET 
        title = ?,
        description = ?,
        status = ?,
        priority = ?,
        due_date = ?,
        assigned_to = ?,
        updated_at = NOW()
    `;

      const values = [
        title,
        description,
        status,
        priority,
        due_date,
        assigned_to || null,
      ];

      // ✅ Always update attachments with the final list
      sql += `, attachments = ?`;
      values.push(attachmentsJson);

      sql += ` WHERE id = ?`;
      values.push(taskIdInParams);


      db.query(sql, values, (err, result) => {
        if (err) {
          console.error("Error updating task:", err);
          return res.status(500).json({
            error: "Failed to update task",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            error: "Task not found",
          });
        }

        /* ✅ UPDATE CALENDAR EVENT */
        const updateCalendarSql = `
        UPDATE calendar_events
        SET 
          title = ?,
          start_datetime = ?,
          end_datetime = ?,
          priority = ?,
          user_id = ?
        WHERE reference_type = 'tasks'
          AND reference_id = ?
      `;

        db.query(updateCalendarSql, [
          `Task: ${title}`,
          due_date,
          due_date,
          priority,
          assigned_to || req.user.id,
          taskIdInParams,
        ]);

        // ✅ Emit socket event for real-time updates
        req.io.emit("task:updated", {
          type: "updated",
          data: {
            id: taskIdInParams,
            title,
            description,
            status,
            priority,
            due_date,
            assigned_to,
            attachments: taskEditAttachments
          },
          userId: assigned_to,
          timestamp: new Date().toISOString()
        });

        // ✅ Notification: Notify the assigned user
        if (assigned_to) {
          addNotification({
            user_id: assigned_to,
            title: "Task Updated",
            message: `Task: "${title}" has been updated or reassigned to you.`,
            reference_type: "TASK",
            reference_id: taskIdInParams
          }, req.io);
        }

        res.json({
          success: true,
          message: "Task updated successfully!",
        });
      });
    } catch (error) {
      console.error("Task Update Error:", error);
      res.status(500).json({ error: "Failed to update task with files" });
    }
  }
);


// DELETE TASK BY ID
app.delete(
  "/tasks/delete/:id",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { id: taskIdToDelete } = req.params;

    // 1️⃣ Delete related calendar events
    const deleteCalendarSql = `
      DELETE FROM calendar_events
      WHERE reference_type = 'tasks'
      AND reference_id = ?
    `;

    db.query(deleteCalendarSql, [taskIdToDelete], (calErr) => {
      if (calErr) {
        console.error("Error deleting calendar event:", calErr);
        return res.status(500).json({
          success: false,
          error: "Failed to delete calendar events",
        });
      }

      // 2️⃣ Delete task
      const deleteTaskSql = "DELETE FROM tasks WHERE id = ?";

      db.query(deleteTaskSql, [taskIdToDelete], (taskErr, result) => {
        if (taskErr) {
          console.error("Error deleting task:", taskErr);
          return res.status(500).json({
            success: false,
            error: "Failed to delete task",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            success: false,
            error: "Task not found",
          });
        }

        // ✅ Emit socket event for real-time updates
        req.io.emit("task:deleted", {
          type: "deleted",
          id: taskIdToDelete,
          timestamp: new Date().toISOString()
        });

        // 3️⃣ Success response
        res.json({
          success: true,
          message: "Task and related calendar events deleted successfully",
        });
      });
    });
  }
);


//------------------------
// USER DASHBOARD
//------------------------
app.put("/leads/start", verifyToken, (req, res) => {
  const leadId = req.params;

  const sql = `UPDATE leads SET updated_at = NOW(), lead_status='IN_PROGRESS' WHERE id = ?`;

  db.query(sql, [leadId], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to update work start" });

    // ✅ Emit socket event
    req.io.emit("lead:updated", {
      type: "work_started",
      data: { id: leadId, lead_status: "IN_PROGRESS" },
      userId: req.user.id,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  });
});

app.get("/user/leads", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      l.*, 
      u.name AS assigned_user_name
    FROM leads l
    LEFT JOIN users u
      ON l.assigned_to = u.id
    WHERE l.assigned_to = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log("Error Fetching Data!", err);
      return res.status(500).json({ error: "Error Fetching Data!" });
    }
    res.status(200).json(result);
  });
});

//GET ID SPECIFIC LEAD
app.get('/leads/:id', verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = 'SELECT * from leads where id =?';

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).json({ error: 'Error fetching lead data!' })
    }
    res.json(result[0])
  })
})

// //START WORK BUTTON ROUTE
// app.post("/reports/start/:leadId",verifyToken, (req, res) => {
//   const { leadId } = req.params;
//   const { lead_status } = req.body;

//   if (!leadId) {
//     return res.status(400).json({ error: "Lead ID required" });
//   }

//   // 1. Check if work already started
//   const checkSql = `
//     SELECT id FROM reports
//     WHERE lead_id = ? AND closed_at IS NULL
//   `;

//   db.query(checkSql, [leadId], (err, rows) => {
//     if (err) {
//       console.log(err);
//       return res.status(500).json({ error: "Failed to check active work" });
//     }

//     if (rows.length > 0) {
//       return res.status(400).json({
//         error: "Work already started for this lead",
//       });
//     }

//     // 2. Fetch assigned user from leads table
//     const leadSql = `
//       SELECT l.assigned_to, u.name
//       FROM leads l
//       JOIN users u ON u.id = l.assigned_to
//       WHERE l.id = ?
//     `;

//     db.query(leadSql, [leadId], (err2, leadRows) => {
//       if (err2) {
//         console.log(err2);
//         return res.status(500).json({ error: "Failed to fetch lead" });
//       }

//       if (leadRows.length === 0) {
//         return res.status(404).json({ error: "Lead not found" });
//       }

//       const userId = leadRows[0].assigned_to; // ✅ USER ID
//       const assignedToName = leadRows[0].name;

//       // 3. Insert report
//       const insertSql = `
//         INSERT INTO reports
//         (lead_id, user_id, started_at, lead_status, assigned_to)
//         VALUES (?, ?, NOW(), ?, ?)
//       `;

//       db.query(
//         insertSql,
//         [leadId, userId, lead_status, assignedToName],
//         (err3, result3) => {
//           if (err3) {
//             console.log(err3);
//             return res.status(500).json({ error: "Failed to start work" });
//           }

//           res.json({
//             success: true,
//             reportId: result3.insertId,
//           });
//         }
//       );
//     });
//   });
// });


// //CLOSE WORK BUTTON ROUTE
// app.post('/reports/close/:id',verifyToken, (req, res) => {
//     const leadId = req.params.id;
//     const { lead_status } = req.body;

//     const sql = `
//         SELECT id FROM reports 
//         WHERE lead_id = ? AND closed_at IS NULL
//         ORDER BY started_at DESC
//         LIMIT 1
//     `;

//     db.query(sql, [leadId], (err, result) => {
//         if (err) return res.status(500).json({ error: "Query error" });
//         if (result.length === 0) return res.status(400).json({ error: "No active reports" });

//         const reportId = result[0].id;

//         const updateSql = `
//             UPDATE reports
//             SET closed_at = NOW(), lead_status = ?
//             WHERE id = ?
//         `;

//         db.query(updateSql, [lead_status, reportId], (err2) => {
//             if (err2) return res.status(500).json({ error: "Update failed" });
//             res.json({ success: true });
//         });
//     });
// });

//UPDATING LEAD STATUS
app.put('/leads/status/:id', verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { status } = req.body;

  const sql = `UPDATE leads SET lead_status = ? WHERE id = ?`;

  db.query(sql, [status, taskIdInParams], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: err.message });
    }

    // ✅ Notify assigned user
    db.query(`SELECT assigned_to, name FROM leads WHERE id = ?`, [taskIdInParams], (leadErr, leadResult) => {
      if (!leadErr && leadResult.length > 0) {
        const { assigned_to, name: leadName } = leadResult[0];
        if (assigned_to) {
          addNotification({
            user_id: assigned_to,
            title: "Lead Status Updated",
            message: `Lead "${leadName}" status has been changed to ${status}.`,
            reference_type: 'LEAD',
            reference_id: taskIdInParams
          }, req.io);
        }
      }
    });

    // ✅ Emit socket event
    req.io.emit("lead:updated", {
      type: "updated",
      data: { id: taskIdInParams, lead_status: status },
      userId: req.user.id,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  });
});

//GET ACTIVE WORKING LEADS
app.get("/reports/active", verifyToken, (req, res) => {
  const sql = `
      SELECT lead_id 
      FROM reports 
      WHERE closed_at IS NULL
    `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "DB error" });

    const activeLeadIds = result.map(r => r.lead_id);

    res.json(activeLeadIds);
  });
});

//------------------------
// PROFILE
//------------------------
app.get("/user/profile", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.role,
      u.gender,
      u.created_at,
      u.image,

      d.name AS department_name,
      des.name AS designation_name

    FROM users u
    LEFT JOIN departments d 
      ON u.department = d.department_id

    LEFT JOIN designations des
      ON u.designation = des.id

    WHERE u.id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log("Profile Fetch Error:", err);
      return res.status(500).json({ error: "Error fetching profile!" });
    }

    res.json(result[0]);
  });
});



//-------------------------
// ATTENDANCE & LEAVE
//-------------------------

// --- OFFICE COORDINATES (Change these to your office's lat/long) ---
const OFFICE_LAT = 20.396339958822548; // Placeholder
const OFFICE_LONG = 72.91285310065366; // Placeholder
const ALLOWED_RADIUS_KM = 0.1; // 500 meters

// Helper: Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// GET ATTENDANCE STATUS
app.get('/attendance/status', verifyToken, (req, res) => {
  const userId = req.user.id;
  const today = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().split('T')[0];

  const sql = "SELECT * FROM attendance WHERE user_id = ? AND `date` = ?";
  db.query(sql, [userId, today], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) return res.json({ check_in: null, check_out: null });
    res.json(result[0]);
  });
});

// GET MY ATTENDANCE LOGS
app.get('/attendance/my-logs', verifyToken, (req, res) => {
  const userId = req.user.id;
  const sql = "SELECT * FROM attendance WHERE user_id = ? ORDER BY `date` DESC LIMIT 30";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// GET MY ATTENDANCE SUMMARY (MONTHLY)
app.get('/attendance/my-summary', verifyToken, (req, res) => {
  const userId = req.user.id;
  const now = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000));
  const month = now.getUTCMonth() + 1;
  const year = now.getUTCFullYear();

  const sql = `
    SELECT 
      COUNT(*) as total_recorded_days,
      SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END) as late,
      SUM(CASE WHEN status = 'HALF_DAY' THEN 1 ELSE 0 END) as half_day,
      SUM(CASE WHEN status = 'OVERTIME' THEN 1 ELSE 0 END) as overtime
    FROM attendance 
    WHERE user_id = ? AND MONTH(date) = ? AND YEAR(date) = ?
  `;

  db.query(sql, [userId, month, year], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result[0] || { total_recorded_days: 0, present: 0, late: 0, half_day: 0, overtime: 0 });
  });
});

// CHECK IN
app.post('/attendance/check-in', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { latitude, longitude } = req.body;
  const today = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().split('T')[0];

  // Geolocation Check
  if (!latitude || !longitude) {
    return res.status(400).json({ error: "Location access is required to check in" });
  }

  const distance = calculateDistance(latitude, longitude, OFFICE_LAT, OFFICE_LONG);
  if (distance > ALLOWED_RADIUS_KM) {
    return res.status(403).json({ error: "You aren't at your office. Please go to office 😊" });
  }

  // Check if already checked in
  db.query("SELECT id FROM attendance WHERE user_id = ? AND `date` = ?", [userId, today], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length > 0) return res.status(400).json({ error: "Already checked in today" });

    // Determine Status based on time
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    let status = 'PRESENT';

    if (minutes > 780) { // After 1:00 PM
      status = 'HALF_DAY';
    } else if (minutes > 640) { // After 10:40 AM
      status = 'LATE';
    }

    const sql = "INSERT INTO attendance (user_id, date, check_in, status, lat, lng) VALUES (?, ?, NOW(), ?, ?, ?)";
    db.query(sql, [userId, today, status, latitude, longitude], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // ✅ Emit socket event
      req.io.emit("attendance:updated", {
        type: "check-in",
        userId: userId,
        status: status,
        timestamp: new Date().toISOString()
      });

      res.json({ success: true, message: `Checked in successfully as ${status}` });
    });
  });
});

// CHECK OUT
app.post('/attendance/check-out', verifyToken, (req, res) => {
  const userId = req.user.id;
  const today = new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().split('T')[0];

  db.query("SELECT id, check_in, status FROM attendance WHERE user_id = ? AND `date` = ? AND check_out IS NULL", [userId, today], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.length === 0) return res.status(400).json({ error: "No active check-in found" });

    const checkInTime = new Date(result[0].check_in);
    const checkOutTime = new Date();
    const totalHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

    // Determine Status update on checkout
    const checkInStatus = result[0].status;
    const checkoutMinutes = checkOutTime.getHours() * 60 + checkOutTime.getMinutes();
    let finalStatus = checkInStatus;

    if (checkoutMinutes < 780) { // Before 1:00 PM
      finalStatus = 'HALF_DAY';
    } else if (checkoutMinutes >= 1080) { // After 6:00 PM
      // Note: 'OVERTIME' removed as it's not in the DB ENUM and causes errors
      // Keeping it as 'PRESENT' (or 'LATE'/'HALF_DAY' if that was the check-in status)
    }

    const sql = "UPDATE attendance SET check_out = NOW(), total_hours = ?, status = ? WHERE id = ?";
    db.query(sql, [totalHours, finalStatus, result[0].id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // ✅ Emit socket event
      req.io.emit("attendance:updated", {
        type: "check-out",
        userId: userId,
        status: finalStatus,
        totalHours: totalHours,
        timestamp: new Date().toISOString()
      });

      res.json({ success: true, message: `Checked out successfully. Today's status: ${finalStatus}` });
    });
  });
});

// ADMIN: GET DAILY ATTENDANCE
app.get('/admin/attendance', verifyToken, authorize('admin'), (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().split('T')[0];

  const sql = `
    SELECT u.id, u.name, u.role, a.check_in, a.check_out, a.total_hours, a.status 
    FROM users u
    LEFT JOIN attendance a ON u.id = a.user_id AND a.\`date\` = ?
    WHERE u.role != 'admin'
  `;

  db.query(sql, [targetDate], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// --- LEAVE REQUESTS ---

// GET MY LEAVES
app.get('/leave-requests/my', verifyToken, (req, res) => {
  const userId = req.user.id;
  const sql = "SELECT * FROM leave_requests WHERE user_id = ? ORDER BY applied_at DESC";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "DB Error" });
    res.json(result);
  });
});

// SUBMIT LEAVE
app.post('/leave-requests', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { leave_type, start_date, end_date, reason } = req.body;

  const sql = "INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason, applied_at) VALUES (?, ?, ?, ?, ?, NOW())";
  db.query(sql, [userId, leave_type, start_date, end_date, reason], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to submit leave" });

    // ✅ Emit socket event
    req.io.emit("leave:created", {
      type: "created",
      userId: userId,
      leave_type,
      reason,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  });
});

// ADMIN: GET ALL LEAVE REQUESTS
app.get('/admin/leave-requests', verifyToken, authorize('admin'), (req, res) => {
  const { date } = req.query;
  let sql = `
    SELECT lr.*, u.name as user_name 
    FROM leave_requests lr 
    JOIN users u ON lr.user_id = u.id 
  `;
  let params = [];

  if (date) {
    sql += " WHERE ? BETWEEN DATE(lr.start_date) AND DATE(lr.end_date) ";
    params.push(date);
  }

  sql += " ORDER BY lr.applied_at DESC";

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
});

// ADMIN: UPDATE LEAVE STATUS
app.put('/admin/leave-requests/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { status } = req.body;

  db.query("UPDATE leave_requests SET status = ? WHERE id = ?", [status, taskIdInParams], (err) => {
    if (err) return res.status(500).json({ error: "Update failed" });

    // ✅ Emit socket event
    req.io.emit("leave:updated", {
      type: "updated",
      id: taskIdInParams,
      status: status,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  });
});

//-------------------------
// TASKS
//-------------------------

//GET USER TASKS
app.get('/user/tasks', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT * 
    FROM tasks 
    WHERE assigned_to = ? 
    ORDER BY due_date ASC
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Error fetching tasks!" });
    res.json(result);
  });
});

// GET SINGLE TASK DATA
app.get("/tasks/view/:taskId", verifyToken, (req, res) => {
  const { taskId } = req.params;

  const sql = "SELECT * FROM tasks WHERE id = ?";

  db.query(sql, [taskId], (err, result) => {
    if (err) {
      console.log("Error fetching task:", err);
      return res.status(500).json({ error: "Error finding task details!" });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: "Task not found!" });
    }

    res.json(result[0]);
  });
});

// UPDATE TASK STATUS
app.put(
  "/tasks/status/:taskId",
  verifyToken,
  uploadTaskFiles.array("attachments", 5), // ✅ Handle files
  async (req, res) => {
    const { taskId } = req.params;
    const { status, description } = req.body;

    const allowedStatus = ["TO_DO", "PENDING", "IN_PROGRESS", "COMPLETED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Update description is required" });
    }

    const existingFilesList = JSON.parse(req.body.existingAttachments || "[]");

    if (status === "COMPLETED" && (!req.files || req.files.length === 0) && existingFilesList.length === 0) {
      return res.status(400).json({ error: "At least one file is required for completion" });
    }

    try {
      const newFiles = req.files ? req.files.map((file) => file.path) : [];
      const taskStatusAttachments = [...existingFilesList, ...newFiles];

      const sql = `
        UPDATE tasks 
        SET status = ?, attachments = ?, completion_description = ?, updated_at = NOW() 
        WHERE id = ?
      `;

      db.query(sql, [status, JSON.stringify(taskStatusAttachments), description, taskId], (err, result) => {
        if (err) {
          console.log("Error updating task status:", err);
          return res.status(500).json({ error: "Error updating status!" });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "Task not found!" });
        }

        req.io.emit("tasks-changed");

        res.json({ success: true, message: "Task status and files updated" });
      });
    } catch (error) {
      console.error("Task update error:", error);
      res.status(500).json({ error: "Failed to process update" });
    }
  }
);

// GET ALL PROJECT REPORTS (ADMIN)
app.get(
  "/project-reports",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const sql = `
      SELECT
        pr.report_id,
      pr.project_id,
      p.project_name,
      p.status AS project_status,

      pr.user_id,
      u.name AS user_name,

      pr.start_time AS started_at,
      pr.end_time AS closed_at,

        pr.start_description,
        pr.close_description,
        pr.attachments,

      CASE
          WHEN pr.end_time IS NULL THEN 'WORKING'
          ELSE 'CLOSED'
        END AS report_status

      FROM project_reports pr
      JOIN projects p ON pr.project_id = p.project_id
      JOIN users u ON pr.user_id = u.id

      ORDER BY pr.start_time DESC
      `;

    db.query(sql, (err, result) => {
      if (err) {
        console.log("PROJECT REPORT ERROR:", err);
        return res
          .status(500)
          .json({ error: "Error fetching project reports" });
      }

      res.json(result);
    });
  }
);

// DOWNLOAD SESSION FILES (Admin)
app.get(
  "/admin/reports/attachments/:reportId",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { reportId } = req.params;

    const sql = "SELECT attachments FROM project_reports WHERE report_id = ?";
    db.query(sql, [reportId], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Report not found" });
      }

      let attachments = [];
      try {
        attachments = result[0].attachments ? JSON.parse(result[0].attachments) : [];
      } catch (e) {
        attachments = [];
      }

      if (attachments.length === 0) {
        return res.status(400).json({ error: "No files found for this report" });
      }

      if (attachments.length === 1 && !attachments[0].startsWith("http")) {
        // Single local file - serve directly
        const filename = attachments[0];
        const fullPath = path.join(__dirname, filename.startsWith("/") ? filename.substring(1) : filename);

        if (fs.existsSync(fullPath)) {
          return res.download(fullPath, path.basename(filename));
        } else {
          return res.status(404).json({ error: "File not found on server" });
        }
      } else if (attachments.length === 1 && attachments[0].startsWith("http")) {
        // Single remote file - redirect
        return res.redirect(attachments[0]);
      } else {
        // Multiple files - ZIP them
        const archive = archiver("zip", { zlib: { level: 9 } });
        res.attachment(`Report_${reportId}_Files.zip`);
        archive.pipe(res);

        for (const filename of attachments) {
          await addFileToArchive(archive, filename, path.basename(filename));
        }

        archive.finalize();
      }
    });
  }
);



//----------------------
// NOTIFICATION
//----------------------
// CREATE NOTIFICATION
app.post("/notifications", verifyToken, authorize("admin"), (req, res) => {
  const { user_id, title, message, reference_type, reference_id } = req.body;

  if (!user_id || !title || !message || !reference_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const sql = `
    INSERT INTO notifications
      (user_id, title, message, reference_type, reference_id, status)
    VALUES(?, ?, ?, ?, ?, 'UNREAD')
        `;

  db.query(
    sql,
    [user_id, title, message, reference_type, reference_id],
    (err, result) => {
      if (err) {
        console.log("NOTIFICATION INSERT ERROR:", err);
        return res.status(500).json({ error: "Notification insert failed" });
      }

      res.json({
        success: true,
        notification_id: result.insertId,
      });
    }
  );
});

// SEND NOTIFICATION BASED ON PROJECT REPORT
app.post(
  "/notifications/project-report",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { report_id, title, message } = req.body;

    if (!report_id || !title || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const selectSql = `
      SELECT p.assigned_to 
      FROM project_reports pr
      JOIN projects p ON pr.project_id = p.project_id
      WHERE pr.report_id = ?
    `;

    db.query(selectSql, [report_id], (err, selectResult) => {
      if (err || selectResult.length === 0) {
        return res.status(400).json({ error: "Invalid report_id or project not found" });
      }

      const assigned_to = selectResult[0].assigned_to;

      addNotification({
        user_id: assigned_to,
        title: title,
        message: message,
        reference_type: 'PROJECT_REPORT',
        reference_id: report_id
      }, req.io);

      res.json({ success: true });
    });
  }
);




//GET NOTIFICATIONS
app.get("/notifications", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT *
      FROM notifications
    WHERE user_id = ?
      ORDER BY created_at DESC
      `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});




//GET NOTIFICATION SINGLE USER
app.get("/notifications/user/:id", verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;

  const sql = " SELECT id,user_id,title,message,reference_id,status,created_at FROM notifications WHERE user_id = ?"

  db.query(sql, [taskIdInParams], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result)
  })
})


//MAIL COUNT
app.get('/mails', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = "SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND status = 'UNREAD'"

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error getting message count!' })
    }
    res.json({ total: result[0].total })
  })

})

//UPDATE STATUS AS READ
app.put("/notifications/read-all", verifyToken, (req, res) => {
  const userId = req.user.id;

  db.query(
    "UPDATE notifications SET status = 'READ' WHERE user_id = ?",
    [userId],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});


//DELETE SPECIFIC NOTIFICATIONS
app.delete("/notifications/clear", verifyToken, (req, res) => {
  const userId = req.user.id;

  db.query(
    "DELETE FROM notifications WHERE user_id = ?",
    [userId],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    }
  );
});

//------------------
// PROJECTS
//------------------

//Get all projects
app.get('/admin/projects', verifyToken, authorize('admin'), (req, res) => {
  const sql = `
      SELECT 
        p.*,
      u1.name AS assigned_to_name
      FROM projects p
      LEFT JOIN users u1 ON p.assigned_to = u1.id
      `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching projects!' })
    }
    res.json(result)
  })
})

// GET PROJECTS BY USER (WITH RUNNING STATUS)
app.get('/user/projects', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      p.project_id,
      p.project_name,
      p.company_name,
      p.due_date,
      p.email,
      p.phone,
      p.description,
      p.source,
      p.status,
      p.attachments,
      u2.name AS assigned_by_name,
      d.name AS assigned_by_designation,
      pr.status AS running_status
    FROM projects p
    LEFT JOIN users u2 ON p.assigned_by = u2.id
    LEFT JOIN designations d ON u2.designation = d.id
    LEFT JOIN project_reports pr
      ON p.project_id = pr.project_id
      AND pr.end_time IS NULL
    WHERE p.assigned_to = ?
      `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Error fetching projects!' });
    }
    res.json(result);
  });
});

// DOWNLOAD ALL PROJECT FILES (ZIP)
app.get("/user/projects/download-all/:projectId", verifyToken, async (req, res) => {
  const { projectId } = req.params;

  try {
    const sql = "SELECT * FROM projects WHERE project_id = ?";
    db.query(sql, [projectId], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Project not found" });
      }

      const project = result[0];
      let files = [];
      try {
        files = project.attachments ? JSON.parse(project.attachments) : [];
      } catch (e) {
        files = [];
      }

      if (files.length === 0) {
        return res.status(400).json({ error: "No files to download" });
      }

      const archive = archiver("zip", { zlib: { level: 9 } });
      res.attachment(`Project_${projectId}_Files.zip`);
      archive.pipe(res);

      for (const filename of files) {
        await addFileToArchive(archive, filename, path.basename(filename));
      }

      archive.finalize();
    });
  } catch (error) {
    console.error("ZIP Error:", error);
    res.status(500).json({ error: "Failed to create zip" });
  }
});

app.post("/admin/projects/add", verifyToken, authorize("admin"), uploadProjectFiles.array("attachments", 5), async (req, res) => {

  const {
    project_name,
    description,
    company_name,
    phone,
    assigned_to,
    email,
    source,
    due_date
  } = req.body;

  const assigned_by = req.user.id;

  // ✅ Manual Cloudinary upload to organized folder
  const attachments = [];
  if (req.files && req.files.length > 0) {
    const projectFolder = `uploads/projects/${(project_name || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
    for (const file of req.files) {
      try {
        console.log("📤 Uploading project file to Cloudinary:", file.path);
        const safeName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '_');
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "auto",
          folder: projectFolder,
          public_id: `${Date.now()}_${safeName}`,
        });
        console.log("✅ Cloudinary upload success:", result.secure_url);
        attachments.push(result.secure_url);
      } catch (uploadErr) {
        console.error("❌ Cloudinary upload error for file:", file.originalname, uploadErr?.message || uploadErr);
      } finally {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }
  }

  const sql = `
    INSERT INTO projects 
    (project_name, description, company_name, phone,
     assigned_to, assigned_by, email, source, due_date, attachments)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    project_name,
    description,
    company_name,
    phone,
    assigned_to || null,
    assigned_by,
    email,
    source,
    due_date,
    JSON.stringify(attachments)
  ], (err, result) => {

    if (err) return res.status(500).json({ error: err.message });

    const projectId = result.insertId;

    console.log("📋 Project created successfully. ID:", projectId);
    console.log("📅 Syncing project due date to calendar:", due_date);

    // ✅ Calendar Sync
    const formattedDueDate = due_date.includes('T') ? due_date : `${due_date} 23:59:59`;

    syncCalendarEvent({
      title: `Project Due: ${project_name}`,
      start_datetime: formattedDueDate,
      end_datetime: formattedDueDate,
      event_type: "project",
      user_id: assigned_to || assigned_by,
      reference_id: projectId,
      reference_type: "projects"
    }, (syncErr) => {
      if (syncErr) {
        console.error("⚠️ Warning: Project created but calendar sync failed:", syncErr.message);
      }
    });

    // ✅ Emit socket event
    req.io.emit("project:created", {
      type: "created",
      data: {
        id: projectId,
        project_name,
        description,
        company_name,
        phone,
        assigned_to,
        assigned_by,
        email,
        source,
        due_date,
        attachments
      },
      userId: assigned_to,
      timestamp: new Date().toISOString()
    });

    // ✅ Notification: Notify the assigned user
    if (assigned_to) {
      addNotification({
        user_id: assigned_to,
        title: "New Project Assigned",
        message: `Project: "${project_name}" has been assigned to you.`,
        reference_type: "PROJECT",
        reference_id: projectId
      }, req.io);
    }

    res.status(201).json({
      success: true,
      message: "Project + Calendar Event Created",
      projectId,
      attachments
    });
  });
});




//Assign Projects
app.put('/admin/projects/assign', verifyToken, authorize('admin'), (req, res) => {
  const { user_id, project_id } = req.body;
  const assignedBy = req.user.id;

  const sql = "UPDATE projects SET assigned_to = ?, assigned_by = ? WHERE project_id = ?"

  db.query(sql, [user_id, assignedBy, project_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Assignment Error!' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Project not found!' });
    }

    // ✅ Update Calendar Event user
    db.query(`
      UPDATE calendar_events
      SET user_id = ?
      WHERE reference_type = 'projects'
        AND reference_id = ?
    `, [user_id, project_id]);

    // ✅ Emit socket event for real-time updates
    req.io.emit("project:assigned", {
      type: "assigned",
      data: {
        id: project_id,
        assigned_to: user_id,
        assigned_by: assignedBy
      },
      userId: user_id,
      timestamp: new Date().toISOString()
    });

    // ✅ Notification: Notify the assigned user
    addNotification({
      user_id,
      title: "New Project Assigned",
      message: `You have been assigned to a project: ID #${project_id}`,
      reference_type: "PROJECT",
      reference_id: project_id
    }, req.io);

    res.json({ success: true, message: 'Project assigned successfully!' });
  });
});

// Update Project
app.put("/admin/projects/edit/:id", verifyToken, authorize("admin"), uploadProjectFiles.array("attachments", 5), async (req, res) => {

  const { id: taskIdInParams } = req.params;
  const { project_name, due_date, company_name, email, phone, description, source, assigned_to } = req.body;

  // ✅ Manual Cloudinary upload to organized folder
  const newFiles = [];
  if (req.files && req.files.length > 0) {
    const projectFolder = `uploads/projects/${(project_name || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
    for (const file of req.files) {
      try {
        console.log("📤 Uploading new project file to Cloudinary:", file.path);
        const safeName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '_');
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "auto",
          folder: projectFolder,
          public_id: `${Date.now()}_${safeName}`,
        });
        console.log("✅ Cloudinary upload success:", result.secure_url);
        newFiles.push(result.secure_url);
      } catch (uploadErr) {
        console.error("❌ Cloudinary upload error for file:", file.originalname, uploadErr?.message || uploadErr);
      } finally {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }
  }

  const existingAttachments = JSON.parse(req.body.existingAttachments || "[]");
  const projectEditAttachments = [...existingAttachments, ...newFiles];

  const sql = `
    UPDATE projects 
    SET project_name=?, due_date=?, company_name=?, email=?, 
        phone=?, description=?, source=?, attachments=?, assigned_to=?
    WHERE project_id=?
  `;

  db.query(sql, [
    project_name,
    due_date,
    company_name,
    email,
    phone,
    description,
    source,
    JSON.stringify(projectEditAttachments),
    assigned_to || null,
    taskIdInParams
  ], (err) => {

    if (err) return res.status(500).json({ error: err.message });

    // ✅ Calendar Sync - Ensure due_date is in proper format
    const formattedDueDate = due_date.includes('T') ? due_date : `${due_date} 23:59:59`;

    // ✅ Update Calendar Event
    // Use syncCalendarEvent if not exists, otherwise update
    db.query(`SELECT id FROM calendar_events WHERE reference_type='projects' AND reference_id=?`, [taskIdInParams], (findErr, findResult) => {
      if (!findErr && findResult.length > 0) {
        // Update existing
        db.query(`
          UPDATE calendar_events
          SET title=?, start_datetime=?, end_datetime=?, user_id=?
          WHERE reference_type='projects'
            AND reference_id=?
        `, [
          `Project Due: ${project_name}`,
          formattedDueDate,
          formattedDueDate,
          assigned_to || req.user.id,
          taskIdInParams
        ]);
      } else {
        // Create if missing
        syncCalendarEvent({
          title: `Project Due: ${project_name}`,
          start_datetime: formattedDueDate,
          end_datetime: formattedDueDate,
          event_type: "project",
          user_id: assigned_to || req.user.id,
          reference_id: taskIdInParams,
          reference_type: "projects"
        });
      }
    });

    // ✅ Emit socket event for real-time updates
    req.io.emit("project:updated", {
      type: "updated",
      data: {
        id: taskIdInParams,
        project_name,
        due_date,
        company_name,
        email,
        phone,
        description,
        source,
        assigned_to,
        attachments: projectEditAttachments
      },
      userId: assigned_to,
      timestamp: new Date().toISOString()
    });

    // ✅ Notification: Notify the assigned user
    if (assigned_to) {
      addNotification({
        user_id: assigned_to,
        title: "Project Updated",
        message: `Project: "${project_name}" has been updated or reassigned to you.`,
        reference_type: "PROJECT",
        reference_id: taskIdInParams
      }, req.io);
    }

    res.json({ success: true });
  });
});

//DELETE PROJECT
app.delete("/admin/projects/:id", verifyToken, authorize("admin"), (req, res) => {

  const { id: taskIdInParams } = req.params;

  db.query(`DELETE FROM calendar_events
            WHERE reference_type = 'projects'
            AND reference_id =? `, [taskIdInParams]);

  db.query("DELETE FROM projects WHERE project_id=?", [taskIdInParams], (err) => {

    if (err) return res.status(500).json({ error: err.message });

    // ✅ Emit socket event for real-time updates
    req.io.emit("project:deleted", {
      type: "deleted",
      id: taskIdInParams,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  });
});



//------------------
// PROJECT REPORTS
//------------------
// START PROJECT
app.post('/user/projects/start', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { project_id, description } = req.body;

  console.log("START PROJECT REQUEST:", { userId, project_id, description });

  if (!project_id) {
    return res.status(400).json({ error: "project_id is required" });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({ error: "Work update is required" });
  }

  // 1. Check if already started
  const checkSql = `
    SELECT report_id 
    FROM project_reports 
    WHERE project_id = ?
      AND user_id = ?
        AND status = 'STARTED'
          `;

  db.query(checkSql, [project_id, userId], (checkErr, checkResult) => {
    if (checkErr) {
      console.error("Start Project Check Error:", checkErr);
      return res.status(500).json({ error: "Database error checking status" });
    }

    if (checkResult.length > 0) {
      // Already running - this is fine, suppress error or return success
      return res.json({ success: true, message: "Project already started" });
    }

    // 2. Insert new report
    const insertSql = `
      INSERT INTO project_reports(project_id, user_id, start_time, start_description, status)
      VALUES(?, ?, NOW(), ?, 'STARTED')
        `;

    db.query(insertSql, [project_id, userId, description || null], (insertErr) => {
      if (insertErr) {
        console.error("Start Project Insert Error:", insertErr);
        return res.status(500).json({ error: "Failed to start project" });
      }

      res.json({ success: true, message: "Project started" });
    });
  });
});






//CLOSE PROJECT
app.post('/user/projects/close', verifyToken, uploadProjectReportFiles.array("attachments", 5), async (req, res) => {
  const { project_id, description } = req.body;

  if (!project_id) {
    return res.status(400).json({ error: "project_id is required" });
  }

  // ✅ Get project name for folder organization
  const projectName = await new Promise((resolve) => {
    db.query("SELECT project_name FROM projects WHERE project_id = ?", [project_id], (err, rows) => {
      if (err || !rows || rows.length === 0) return resolve("general");
      resolve(rows[0].project_name);
    });
  });

  // ✅ Manual Cloudinary upload to organized folder
  const attachments = [];
  if (req.files && req.files.length > 0) {
    const reportFolder = `uploads/project_reports/${projectName.replace(/[^a-zA-Z0-9]/g, "_")}`;
    for (const file of req.files) {
      try {
        console.log("📤 Uploading report file to Cloudinary:", file.path);
        const safeName = path.parse(file.originalname).name.replace(/[^a-zA-Z0-9]/g, '_');
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "auto",
          folder: reportFolder,
          public_id: `${Date.now()}_${safeName}`,
        });
        console.log("✅ Cloudinary upload success:", result.secure_url);
        attachments.push(result.secure_url);
      } catch (uploadErr) {
        console.error("❌ Cloudinary upload error for file:", file.originalname, uploadErr?.message || uploadErr);
      } finally {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }
  }

  console.log("--- PROJECT CLOSE REQUEST ---");
  console.log("Project ID:", project_id);
  console.log("Description:", description);
  console.log("Attachments count:", attachments.length);

  if (!project_id) {
    console.error("Project close failed: project_id is missing");
    return res.status(400).json({
      error: "project_id is required"
    });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({ error: "Work update is required" });
  }

  // Direct SQL update instead of stored procedure
  const updateSql = `
    UPDATE project_reports
    SET 
        end_time = NOW(),
      close_description = ?,
      status = 'CLOSED'
    WHERE project_id = ?
      AND user_id = ?
        AND status = 'STARTED'
      AND end_time IS NULL
      `;

  db.query(updateSql, [description || null, project_id, req.user.id], (err, result) => {
    if (err) {
      console.error("Close Project Error:", err);
      return res.status(500).json({ error: "Failed to close project" });
    }

    if (result.affectedRows === 0) {
      // Either no project found, or not in STARTED state
      // We can check if it was not found or if already closed, but for generic handling:
      return res.status(400).json({ error: "No active session found to close" });
    }

    // ✅ If attachments provided, update the closed report (same logic as before, but reliable now)
    if (attachments.length > 0) {
      const attachSql = `
        UPDATE project_reports 
        SET attachments = ?
      WHERE project_id = ?
        AND user_id = ?
          AND status = 'CLOSED'
        ORDER BY end_time DESC 
        LIMIT 1
      `;
      db.query(attachSql, [JSON.stringify(attachments), project_id, req.user.id], (updErr) => {
        if (updErr) console.error("Error updating session attachments:", updErr);
      });
    }

    res.json({
      success: true,
      message: "Project closed successfully"
    });
  });
});

// COMPLETE PROJECT (User)
app.put("/user/projects/complete/:id", verifyToken, uploadProjectFiles.array("attachments", 5), async (req, res) => {
  const { id } = req.params;
  const { description } = req.body;

  const existingFilesList = JSON.parse(req.body.existingAttachments || "[]");

  if ((!req.files || req.files.length === 0) && existingFilesList.length === 0) {
    return res.status(400).json({ error: "At least one file is required for completion" });
  }

  try {
    // ✅ Get project name for folder organization
    const projectName = await new Promise((resolve) => {
      db.query("SELECT project_name FROM projects WHERE project_id = ?", [id], (err, rows) => {
        if (err || !rows || rows.length === 0) return resolve("general");
        resolve(rows[0].project_name);
      });
    });

    const safeProjectName = projectName.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    const projectFolder = `uploads/projects/${safeProjectName}`;

    const newFiles = [];
    if (req.files && req.files.length > 0) {
      for (const f of req.files) {
        let fileToUpload = f.path;
        let isTempZip = false;

        // Maintain existing logic: if not a zip, zip it before uploading
        if (path.extname(f.path).toLowerCase() !== '.zip') {
          const zipPath = path.join(path.dirname(f.path), `${Date.now()}_${safeProjectName}.zip`);
          const output = fs.createWriteStream(zipPath);
          const archive = archiver('zip', { zlib: { level: 9 } });

          await new Promise((resolve, reject) => {
            output.on('close', resolve);
            archive.on('error', reject);
            archive.pipe(output);
            archive.file(f.path, { name: path.basename(f.path) });
            archive.finalize();
          });

          fileToUpload = zipPath;
          isTempZip = true;
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        }

        try {
          console.log("📤 Uploading completion file to Cloudinary:", fileToUpload);
          const safeName = path.parse(fileToUpload).name.replace(/[^a-zA-Z0-9]/g, '_');
          const result = await cloudinary.uploader.upload(fileToUpload, {
            resource_type: "auto",
            folder: projectFolder,
            public_id: `${Date.now()}_${safeName}`,
          });
          console.log("✅ Cloudinary upload success:", result.secure_url);
          newFiles.push(result.secure_url);
        } catch (uploadErr) {
          console.error("❌ Cloudinary upload error:", uploadErr?.message || uploadErr);
        } finally {
          if (fs.existsSync(fileToUpload)) fs.unlinkSync(fileToUpload);
        }
      }
    }

    const finalFiles = [...existingFilesList, ...newFiles];

    const sql = "UPDATE projects SET status = 'COMPLETED', attachments = ?, completion_desc = ? WHERE project_id = ? AND assigned_to = ?";
    db.query(sql, [JSON.stringify(finalFiles), description || null, id, req.user.id], (err, result) => {
      if (err) {
        console.error("Complete project error:", err);
        return res.status(500).json({ error: "Failed to complete project" });
      }
      res.json({ success: true, message: "Project marked as completed" });
    });
  } catch (zipErr) {
    console.error("Completion error:", zipErr);
    res.status(500).json({ error: "Error processing attachments" });
  }
});

// REOPEN PROJECT (User)
app.put("/user/projects/reopen/:id", verifyToken, (req, res) => {
  const { id } = req.params;
  const sql = "UPDATE projects SET status = 'IN_PROGRESS' WHERE project_id = ? AND assigned_to = ?";
  db.query(sql, [id, req.user.id], (err, result) => {
    if (err) {
      console.error("Reopen project error:", err);
      return res.status(500).json({ error: "Failed to reopen project" });
    }
    res.json({ success: true, message: "Project reopened successfully" });
  });
});
// DOWNLOAD REPORT FILES (Admin) - Zip all files in a report session
app.get("/admin/reports/download/:reportId", verifyToken, async (req, res) => {
  const { reportId } = req.params;

  try {
    const sql = `
      SELECT pr.attachments, p.project_name 
      FROM project_reports pr 
      JOIN projects p ON pr.project_id = p.project_id 
      WHERE pr.report_id = ?
      `;
    db.query(sql, [reportId], (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Report not found" });
      }

      const projectName = result[0].project_name || "project";
      const safeProjectName = projectName.replace(/[^a-z0-9]/gi, "_").toLowerCase();

      let files = [];
      try {
        files = result[0].attachments ? JSON.parse(result[0].attachments) : [];
      } catch {
        files = [];
      }

      if (files.length === 0) {
        return res.status(400).json({ error: "No files available" });
      }

      const archive = archiver("zip", { zlib: { level: 9 } });
      res.attachment(`${safeProjectName}.zip`);
      archive.pipe(res);

      files.forEach((filePath) => {
        let cleanPath = filePath;
        if (cleanPath.startsWith("/uploads/")) {
          cleanPath = cleanPath.replace("/uploads/", "");
        }
        const fullPath = path.join(__dirname, "uploads", cleanPath);
        if (fs.existsSync(fullPath)) {
          archive.file(fullPath, { name: path.basename(fullPath) });
        }
      });

      archive.finalize();
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Download failed" });
  }
});


// DOWNLOAD ALL PROJECT FILES (Admin) - Zip all project attachments
app.get("/admin/projects/download-all/:projectId", verifyToken, (req, res) => {
  const { projectId } = req.params;

  try {
    const sql = "SELECT attachments, project_name FROM projects WHERE project_id = ?";
    db.query(sql, [projectId], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Project not found" });
      }

      const projectName = result[0].project_name || "project";
      const safeProjectName = projectName.replace(/[^a-z0-9]/gi, "_").toLowerCase();

      let files = [];
      try {
        files = (typeof result[0].attachments === "string")
          ? JSON.parse(result[0].attachments || "[]")
          : (result[0].attachments || []);
      } catch (e) {
        files = [];
      }

      if (files.length === 0) {
        return res.status(400).json({ error: "No files to download" });
      }

      const archive = archiver("zip", { zlib: { level: 9 } });
      res.attachment(`${safeProjectName}.zip`);
      archive.pipe(res);

      for (const filePath of files) {
        await addFileToArchive(archive, filePath, path.basename(filePath));
      }

      archive.finalize();
    });
  } catch (error) {
    console.error("Project download-all error:", error);
    res.status(500).json({ error: "Failed to generate project archive" });
  }
});



// DOWNLOAD PROJECT FILES (Admin) - By Project ID (Legacy support)
app.get("/admin/projects/download", verifyToken, (req, res) => {
  try {
    const relativePath = req.query.path;

    if (!relativePath) {
      return res.status(400).json({ error: "File path required" });
    }

    if (relativePath.startsWith("http")) {
      return res.redirect(relativePath);
    }

    let cleanPath = relativePath;

    // remove starting /uploads/ if exists
    if (cleanPath.startsWith("/uploads/")) {
      cleanPath = cleanPath.replace("/uploads/", "");
    }

    const fullPath = path.join(__dirname, "uploads", cleanPath);

    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: "File not found" });
    }

    res.download(fullPath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Download failed" });
  }
});





//GET ALL USERS with User Roles
app.get('/admin/users', verifyToken, (req, res) => {
  const sql = "Select * from users where role = 'user'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err)
      return res.status(500).json({ error: 'Error fetching users data!' })
    }
    res.json(result)
  })
})

//-----------------
// CALENDAR
//-----------------
// Consolidated into /admin/calendar/events below

app.get("/user/calendar/events", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      id,
      title,
      event_type,
      start_datetime,
      end_datetime
    FROM calendar_events
    WHERE user_id = ?
      ORDER BY COALESCE(start_datetime, end_datetime) ASC
      `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Calendar fetch error:", err);
      return res.status(500).json({ error: "Failed to fetch calendar events" });
    }

    // ✅ Send data exactly like TEMP EVENTS
    res.json(results);
  });
});

//USER CALENDAR_EVENTS
app.get("/user/calendar/events", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      id,
      title,
      event_type,
      end_datetime
    FROM calendar_events
    ORDER BY end_datetime ASC
      `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Calendar fetch error:", err);
      return res.status(500).json({ error: "Failed to fetch calendar events" });
    }

    // ✅ Send data exactly like TEMP EVENTS
    res.json(results);
  });
});





// CREATE CALENDAR EVENT
app.post("/calendar/events", verifyToken, (req, res) => {
  const {
    title,
    start_datetime,
    end_datetime,
    event_type,
    priority
  } = req.body;

  const sql = `
    INSERT INTO calendar_events
      (title, start_datetime, end_datetime, event_type, priority, user_id)
    VALUES(?, ?, ?, ?, ?, ?)
        `;

  db.query(
    sql,
    [
      title,
      start_datetime,
      end_datetime || null,
      event_type,
      priority,
      req.user.id
    ],
    (err, result) => {
      if (err) {
        console.error("Add calendar event error:", err);
        return res.status(500).json({ error: "Failed to add event" });
      }

      res.json({
        success: true,
        id: result.insertId
      });
    }
  );
});



// UPDATE CALENDAR EVENT
app.put("/calendar/events/:id", verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { title, start_datetime, end_datetime, event_type, priority } = req.body;

  const sql = `
    UPDATE calendar_events
    SET title = ?, start_datetime = ?, end_datetime = ?, event_type = ?, priority = ?
      WHERE id = ? AND user_id = ?
        `;

  db.query(
    sql,
    [
      title,
      start_datetime,
      end_datetime,
      event_type,
      priority,
      id,
      req.user.id
    ],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Update failed" });
      }

      res.json({ success: true });
    }
  );
});


// DELETE CALENDAR EVENT
app.delete("/calendar/events/:id", verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;

  db.query(
    "DELETE FROM calendar_events WHERE id = ? AND user_id = ?",
    [id, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Delete failed" });
      res.json({ success: true });
    }
  );
});


// ADD REMINDER
app.post('/user/calendar/events/:id/reminders', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { id: taskIdInParams } = req.params;
  const { minutes_before } = req.body;

  const eventSql = `
    SELECT start_datetime
    FROM calendar_events
    WHERE id = ? AND user_id = ?
      `;

  db.query(eventSql, [id, userId], (err, result) => {
    if (err || result.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const remindAt = new Date(
      new Date(result[0].start_datetime).getTime() - minutes_before * 60000
    );

    db.query(
      `INSERT INTO event_reminders(event_id, remind_at) VALUES(?, ?)`,
      [id, remindAt],
      (err) => {
        if (err) {
          console.log(err);
          return res.status(500).json({ error: 'Error adding reminder' });
        }

        res.json({
          success: true,
          message: 'Reminder added successfully'
        });
      }
    );
  });
});

// ADMIN TEAM CALENDAR
app.get('/admin/calendar/events', verifyToken, authorize('admin'), (req, res) => {
  const { user_id, start, end } = req.query;
  const adminId = req.user.id;

  let sql = `
    SELECT ce.*, u.name AS user_name
    FROM calendar_events ce
    JOIN users u ON ce.user_id = u.id
    WHERE 1 = 1
      `;
  const params = [];

  // Filter meetings: admins only see their own meetings, but see all other events
  sql += ' AND (ce.event_type != "meeting" OR ce.user_id = ?)';
  params.push(adminId);

  if (user_id) {
    sql += ' AND ce.user_id = ?';
    params.push(user_id);
  }

  if (start && end) {
    sql += ' AND ce.start_datetime BETWEEN ? AND ?';
    params.push(start, end);
  }

  sql += ' ORDER BY ce.start_datetime';

  db.query(sql, params, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Error fetching admin calendar' });
    }

    res.json(result);
  });
});



//---------------
// MEETING
//---------------
app.post('/meetings', verifyToken, authorize('admin'), (req, res) => {
  const { title, agenda, meeting_date, meet_link, participants } = req.body;
  const createdBy = req.user.id;

  const sql = `
    INSERT INTO meetings
      (title, agenda, meeting_date, created_by, meet_link)
    VALUES(?, ?, ?, ?, ?)
        `;

  db.query(
    sql,
    [title, agenda, meeting_date, createdBy, meet_link || null],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Failed to create meeting' });
      }

      /* IMPORTANT: DEFINE FIRST */
      const meetingId = result.insertId;

      /* INSERT PARTICIPANTS */
      if (participants?.length) {
        const values = participants.map(userId => [meetingId, userId]);

        db.query(
          `INSERT INTO meeting_participants(meeting_id, user_id) VALUES ? `,
          [values],
          (err) => {
            if (err) console.log('Participant insert error:', err);
          }
        );
      }

      /* CALENDAR EVENT */
      /* CALENDAR EVENT (CREATOR) */
      syncCalendarEvent({
        title: `Meeting: ${title}`,
        start_datetime: meeting_date,
        event_type: 'meeting',
        user_id: createdBy,
        reference_id: meetingId,
        reference_type: 'meetings'
      });

      /* CALENDAR EVENTS (PARTICIPANTS) */
      if (participants?.length) {
        participants.forEach(userId => {
          syncCalendarEvent({
            title: `Meeting: ${title}`,
            start_datetime: meeting_date,
            event_type: 'meeting',
            user_id: userId,
            reference_id: meetingId,
            reference_type: 'meetings'
          });
        });
      }

      /* NOTIFICATIONS */
      if (participants?.length) {
        participants.forEach(userId => {
          addNotification({
            user_id: userId,
            title: "New Meeting Scheduled",
            message: `Meeting "${title}" scheduled on ${meeting_date}`,
            reference_type: 'MEETING',
            reference_id: meetingId
          }, req.io);
        });
      }

      // ✅ Emit socket event
      req.io.emit("meeting:created", {
        type: "created",
        data: {
          id: meetingId,
          title,
          agenda,
          meeting_date,
          meet_link,
          participants,
          created_by: createdBy
        },
        userId: createdBy, // Just for log or ignore
        timestamp: new Date().toISOString()
      });

      res.json({ success: true, meetingId });
    }
  );
});



//FETCH MEETING
app.get('/meetings', verifyToken, authorize('admin'), (req, res) => {
  const sql = `
    SELECT 
      m.*,
      u.name AS created_by_name
    FROM meetings m
    LEFT JOIN users u ON u.id = m.created_by
    ORDER BY m.meeting_date DESC
      `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: "Fetch failed" });
    }
    res.json(result);
  });
});

// DELETE MEETING
app.delete('/meetings/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id: taskIdInParams } = req.params;

  // 1. Delete associated calendar event
  db.query(`DELETE FROM calendar_events WHERE reference_type = 'meetings' AND reference_id =? `, [taskIdInParams]);

  // 2. Delete meeting participants
  db.query(`DELETE FROM meeting_participants WHERE meeting_id =? `, [taskIdInParams]);

  // 3. Delete meeting
  db.query("DELETE FROM meetings WHERE id=?", [taskIdInParams], (err) => {
    if (err) return res.status(500).json({ error: err.message });

    // ✅ Emit socket event
    req.io.emit("meeting:deleted", {
      type: "deleted",
      id: taskIdInParams,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, message: "Meeting deleted successfully" });
  });
});



//FETCH MY MEETING(USER)
// GET USER MEETINGS
app.get("/user/meetings", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      m.id,
      m.title,
      m.agenda,
      m.meeting_date,
      m.meet_link,
      m.status,
      m.created_at
    FROM meetings m
    INNER JOIN meeting_participants mp 
      ON m.id = mp.meeting_id
    WHERE mp.user_id = ?
      ORDER BY m.meeting_date ASC
      `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log("SQL Error:", err);
      return res.status(500).json({ error: "Failed to load meetings" });
    }

    res.json(result);
  });
});


//UPDATE MEETING STATUS
// UPDATE MEETING STATUS (COMPLETED / CANCELLED)
app.put(
  "/meetings/status/:id",
  verifyToken,
  (req, res) => {
    const { id: taskIdInParams } = req.params;
    const { status } = req.body;

    const allowedStatus = ["COMPLETED", "CANCELLED", "CLOSED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    // Update meetings table (status only; avoid updated_at in case column is missing)
    const sql = `UPDATE meetings SET status = ? WHERE id = ? `;

    db.query(sql, [status, taskIdInParams], (err, result) => {
      if (err) {
        console.error("Meeting status update error:", err);
        return res.status(500).json({ error: "Status update failed" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Meeting not found" });
      }

      // Update related calendar_events
      db.query(
        `UPDATE calendar_events SET status = ? WHERE reference_id = ? AND reference_type = 'meetings'`,
        [status, taskIdInParams],
        (calErr) => {
          if (calErr) console.error("Calendar event status update (non-fatal):", calErr);
        }
      );

      // ✅ Fetch participants to notify them
      db.query(`SELECT user_id FROM meeting_participants WHERE meeting_id = ?`, [taskIdInParams], (partErr, participants) => {
        if (!partErr && participants.length > 0) {
          participants.forEach(p => {
            addNotification({
              user_id: p.user_id,
              title: "Meeting Status Updated",
              message: `The meeting (ID: ${taskIdInParams}) has been marked as ${status}.`,
              reference_type: 'MEETING',
              reference_id: taskIdInParams
            }, req.io);
          });
        }
      });

      // ✅ Emit socket event
      req.io.emit("meeting:updated", {
        type: "updated",
        data: {
          id: taskIdInParams,
          status: status
        },
        timestamp: new Date().toISOString()
      });

      res.json({
        success: true,
        message: `Meeting marked as ${status}`
      });
    });
  }
);

//--------------------
// FOLLOW UPS
//--------------------


app.get('/user/followups', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT *
      FROM followups
    WHERE assigned_to = ?
      ORDER BY followup_date ASC
      `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log("Error fetching followups:", err);
      return res.status(500).json({
        error: "Error fetching followups",
        success: false,
      });
    }

    res.json(result);
  });
});


//-------------------
// CALENDAR
//-------------------

// ================= GET CALENDAR EVENTS =================
app.get("/calendar/events", verifyToken, (req, res) => {
  const userId = req.user.id;
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ error: "Start and end dates are required" });
  }

  const sql = `
    SELECT *
      FROM calendar_events
    WHERE user_id = ?
      AND start_datetime BETWEEN ? AND ?
        ORDER BY start_datetime ASC
      `;

  db.query(sql, [userId, start, end], (err, results) => {
    if (err) {
      console.error("Calendar fetch error:", err);
      return res.status(500).json({ error: "Failed to fetch calendar events" });
    }

    res.json(results);
  });
});

// ================= UPDATE CALENDAR EVENT =================
app.put("/calendar/events/:id", verifyToken, (req, res) => {
  const userId = req.user.id;
  const { id: taskIdInParams } = req.params;
  const {
    title,
    event_type,
    start_datetime,
    end_datetime,
    status
  } = req.body;

  const sql = `
    UPDATE calendar_events
    SET title = ?, event_type = ?, start_datetime = ?, end_datetime = ?, status = ?
      WHERE id = ? AND user_id = ?
        `;

  db.query(
    sql,
    [
      title,
      event_type,
      start_datetime,
      end_datetime || null,
      status || "pending",
      id,
      userId
    ],
    (err, result) => {
      if (err) {
        console.error("Calendar update error:", err);
        return res.status(500).json({ error: "Failed to update event" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Event not found" });
      }

      res.json({ success: true });
    }
  );
});

// ================= DELETE CALENDAR EVENT =================
app.delete("/calendar/events/:id", verifyToken, (req, res) => {
  const userId = req.user.id;
  const { id: taskIdInParams } = req.params;

  const sql = `
    DELETE FROM calendar_events
    WHERE id = ? AND user_id = ?
      `;

  db.query(sql, [id, userId], (err, result) => {
    if (err) {
      console.error("Calendar delete error:", err);
      return res.status(500).json({ error: "Failed to delete event" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({ success: true });
  });
});

//-------------------
// CALL LOGS
//-------------------
app.post("/calls/log", verifyToken, (req, res) => {
  const { lead_id, contact_name, phone } = req.body;

  if (!phone) {
    return res.status(400).json({ error: "Phone is required" });
  }

  const sql = `
    INSERT INTO call_history
      (user_id, lead_id, contact_name, phone)
    VALUES(?, ?, ?, ?)
        `;

  db.query(
    sql,
    [req.user.id, lead_id || null, contact_name || null, phone],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to log call" });
      }
      res.json({ success: true, call_id: result.insertId });
    }
  );
});

app.put("/calls/:id/status", verifyToken, (req, res) => {
  const { id: taskIdInParams } = req.params;
  const { status, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  const sql = `
    UPDATE call_history
    SET status = ?, notes = ?
      WHERE id = ?
        `;

  db.query(sql, [status, notes || null, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "DB update failed" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Call not found" });
    }

    res.json({ success: true });
  });
});

//Get Call History (user - own calls only)
app.get('/calls/history', verifyToken, (req, res) => {

  const userId = req.user.id;

  const sql = "SELECT * FROM call_history where user_id = ? ORDER BY call_time DESC"

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log(err)
      res.status(500).json({ error: 'Error fetching data!' })
    }
    res.json(result)
  })
})

// ADMIN: All users' call history (for admin panel)
app.get('/admin/calls/history', verifyToken, authorize('admin'), (req, res) => {
  const sql = `
    SELECT c.*, u.name AS user_name
    FROM call_history c
    LEFT JOIN users u ON c.user_id = u.id
    ORDER BY c.call_time DESC
      `;
  db.query(sql, (err, result) => {
    if (err) {
      console.error('Admin call history error:', err);
      return res.status(500).json({ error: 'Error fetching call history' });
    }
    res.json(result);
  });
});

//EXPORT TO EXCEL APIs

//DEPARTMENTS
app.get("/admins/departments/export", verifyToken, (req, res) => {
  const sql = `
    SELECT 
      d.department_id AS "Department ID",
      d.name AS "Department Name",
      d.status AS "Status",
      COUNT(u.id) AS "Employees"
    FROM departments d
    LEFT JOIN users u 
      ON u.department = d.department_id
    GROUP BY d.department_id
    ORDER BY d.department_id ASC
      `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Departments export API error:", err);
      return res.status(500).json({
        message: "Failed to fetch departments export data",
      });
    }

    res.status(200).json(result);
  });
});

//LEADS EXPORT
app.get("/export/leads", (req, res) => {
  const sql = `
    SELECT
      l.name        AS 'Lead Name',
      l.company     AS 'Company',
      l.email       AS 'Email',
      l.phone       AS 'Phone',
      l.lead_source AS 'Source',
      l.lead_status AS 'Status',
      l.priority    AS 'Priority',
      l.description AS 'Description',
      DATE_FORMAT(l.created_at, '%d %b %Y, %h:%i %p') AS 'Created At',
      DATE_FORMAT(l.updated_at, '%d %b %Y, %h:%i %p') AS 'Updated At'
    FROM leads l
    ORDER BY l.created_at DESC
      `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error("Leads export error:", err);
      return res.status(500).json({
        message: "Failed to fetch leads export data",
      });
    }

    res.status(200).json(rows);
  });
});



app.get("/_db/setup", (req, res) => {
  db.query(
    "CREATE USER IF NOT EXISTS 'crm_user'@'%' IDENTIFIED BY 'Crm@12345'",
    (err) => {
      if (err) return res.status(500).json(err);

      db.query(
        "GRANT ALL PRIVILEGES ON crm.* TO 'crm_user'@'%'",
        (err) => {
          if (err) return res.status(500).json(err);

          db.query("FLUSH PRIVILEGES", (err) => {
            if (err) return res.status(500).json(err);

            res.json({ success: true });
          });
        }
      );
    }
  );
});



//DESIGNATION EXPORT
app.get("/admins/designations/export", verifyToken, authorize("admin"), (req, res) => {
  const sql = `
    SELECT
      d.id                     AS Designation_ID,
      d.name                   AS Designation_Name,
      dept.name                AS Department_Name,
      d.status                 AS Status,
      COUNT(u.id)              AS Employee_Count,
      DATE_FORMAT(d.created_at, '%d %b %Y, %h:%i %p') AS Created_At,
      DATE_FORMAT(d.updated_at, '%d %b %Y, %h:%i %p') AS Updated_At
    FROM designations d
    LEFT JOIN departments dept 
      ON d.department_id = dept.department_id
    LEFT JOIN users u 
      ON u.designation = d.id
    GROUP BY d.id
    ORDER BY d.id ASC
      `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Designations export error:", err);
      return res.status(500).json({
        message: "Failed to fetch designations export data",
      });
    }

    res.status(200).json(result);
  });
});
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0

// ================== START SERVER ==================
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
<<<<<<< HEAD
  console.log(`Server running on port ${PORT}`);
});
=======
  console.log(`✅ Server running on port ${PORT}`);
});
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
