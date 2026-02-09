

// ================== LOAD ENV ==================
const db = require("./db");

require("dotenv").config({
  path: require("path").resolve(__dirname, ".env")
});
const secretkey = process.env.JWT_SECRET;

// ================== IMPORTS ==================
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cron = require("node-cron");
const twilio = require("twilio");
const path = require("path");
const fs = require("fs");
const archiver = require("archiver");
const https = require("https");
const { upload, uploadStream, deleteFromCloudinary } = require("./cloudinaryUpload");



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
app.set("trust proxy", 1);
app.use(cors({
  origin: [
    "https://crm-software-alpha.vercel.app",
    "https://scriptindia-crm.vercel.app",
    "http://localhost:5173"
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"]
}));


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



app.get("/api/test", (req, res) => {
  res.json({ message: "Backend Working" });
});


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

//MULTER CONFIG
const path = require("path");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads/profile"));
  },

  filename: (req, file, cb) => {
    const userName = req.body.name.replace(/\s+/g, "_");
    const ext = path.extname(file.originalname);

    cb(null, userName + ext);
  },
});

const upload = multer({ storage });

/* ✅ TASK FILE STORAGE */
const taskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads/tasks"));
  },

  filename: (req, file, cb) => {
    const taskName = req.body.title
      ? req.body.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()
      : "task";

    const ext = path.extname(file.originalname);

    cb(null, `${taskName}${ext}`);
  },

});

const uploadTaskFiles = multer({ storage: taskStorage });

/* ✅ PROJECT FILE STORAGE (PLATFORM SAFE) */
let projectDir = "uploads/projects";
if (!fs.existsSync("uploads/projects")) {
  // Fallback for Render/Linux environments
  projectDir = path.join(__dirname, "uploads", "projects");
  console.log("Path not found!", projectDir);
}

try {
  if (!fs.existsSync(projectDir)) {
    fs.mkdirSync(projectDir, { recursive: true });
  }
} catch (dirErr) {
  console.error("Error creating project directory:", dirErr);
}

const projectStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, projectDir);
  },
  filename: (req, file, cb) => {
    const projectName = req.headers["x-project-name"]
      ? req.headers["x-project-name"].replace(/[^a-z0-9]/gi, "_").toLowerCase()
      : "project";

    const ext = path.extname(file.originalname);

    cb(null, `${projectName}${ext}`);
  },


});

const uploadProjectFiles = multer({ storage: projectStorage });

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


//REGISTER USERS
app.post(
  "/register",
  upload.single("image"),
  async (req, res) => {
    const saltRounds = 10;

    const { name, email, password, department, designation, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    try {
      // ✅ Hash password
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // ✅ Upload to Cloudinary using stream if file exists
      let imageData = null;
      if (req.file) {
        const uploadResult = await uploadStream(req.file.buffer, "profiles");
        imageData = JSON.stringify(uploadResult); // Store {url, public_id}
      }

      // ✅ Insert user with image metadata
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
          imageData,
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
            image: imageData,
          });
        }
      );
    } catch (err) {
      console.log("Registration Error:", err);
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

    // ROBUST PRODUCTION CHECK
    const isProduction =
      process.env.NODE_ENV === "production" ||
      req.get("host").includes("render.com") ||
      req.get("host").includes("railway.app") ||
      req.secure ||
      req.get("x-forwarded-proto") === "https";

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,        // ALWAYS true (HTTPS only)
      sameSite: "none",    // REQUIRED for cross-site (Safari)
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
  const sql = `
    INSERT INTO calendar_events
    (title, start_datetime, end_datetime, event_type,
     priority, user_id, reference_id, reference_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    data.title,
    data.start_datetime,
    data.end_datetime,
    (data.event_type || "").toLowerCase(),
    (data.priority || "").toLowerCase() || null,
    data.user_id,
    data.reference_id,
    data.reference_type
  ], callback);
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
  const sql = "Select * from users";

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
  const { id } = req.params;

  const sql = "SELECT * FROM users where id = ?"

  db.query(sql, [id], (err, result) => {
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
  async (req, res) => {
    const { id } = req.params;
    const { name, department, designation, gender } = req.body;

    try {
      // 1. Get existing user image to potentially delete it
      db.query("SELECT image FROM users WHERE id = ?", [id], async (err, result) => {
        if (err || result.length === 0) {
          return res.status(404).json({ error: "User not found" });
        }

        const oldImageDataStr = result[0].image;
        let imageData = oldImageDataStr;

        // 2. Upload new image if provided
        if (req.file) {
          // Upload new
          const uploadResult = await uploadStream(req.file.buffer, "profiles");
          imageData = JSON.stringify(uploadResult);

          // Delete old if it was a Cloudinary image
          if (oldImageDataStr) {
            try {
              const oldData = JSON.parse(oldImageDataStr);
              if (oldData.public_id) {
                await deleteFromCloudinary(oldData.public_id);
              }
            } catch (e) {
              console.log("Old image was not JSON or had no public_id, skipping deletion.");
            }
          }
        }

        // 3. Update database
        const sql = "UPDATE users SET name=?, department=?, designation=?, gender=?, image=? WHERE id=?";
        db.query(sql, [name, department, designation, gender, imageData, id], (err) => {
          if (err) {
            console.error("User Update Error:", err);
            return res.status(500).json({ error: "Update failed" });
          }
          res.json({ success: true, image: imageData });
        });
      });
    } catch (err) {
      console.error("User Update Exception:", err);
      res.status(500).json({ error: "Internal Server Error" });
    }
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
  const { id } = req.params;
  const sql = "SELECT id,name FROM designations WHERE department_id = ?";
  db.query(sql, [id], (err, result) => {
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
    const { id } = req.params;

    const sql = "DELETE FROM users WHERE id = ?";

    db.query(sql, [id], (err, result) => {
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
  const today = new Date().toISOString().split("T")[0];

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

  db.query(sql, [id], (err, result) => {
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
  const { id } = req.params;
  const { name, description, status } = req.body;

  const sql = `UPDATE departments 
                 SET name = ?, description = ?, status = ?
                 WHERE department_id = ?`;

  db.query(sql, [name, description, status, id], (err, result) => {
    if (err) {
      console.log("Error updating department:", err);
      return res.status(500).json({ error: "Failed to update department!" });
    }

    res.json({
      message: "Department Updated Successfully!",
      id,
      name,
      description,
      status
    });
  });
});

//DELETE DEPARTMENT
app.delete('/admins/departments/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM departments where department_id=?"

  db.query(sql, [id], (err, result) => {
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
  const { id } = req.params;
  const { name, department_id, status } = req.body;

  const sql = `UPDATE designations 
                 SET name = ?, department_id = ?, status = ?
                 WHERE id = ?`;

  db.query(sql, [name, department_id, status, id], (err, result) => {
    if (err) {
      console.log("Error updating designations:", err);
      return res.status(500).json({ error: "Failed to update designations!" });
    }

    res.json({
      message: "Designation Updated Successfully!",
      id,
      name,
      department_id,
      status
    });
  });
});

//DELETE DEPARTMENT
app.delete('/admins/designations/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM designations where id=?"

  db.query(sql, [id], (err, result) => {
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
  const { id } = req.params;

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
      id,
    ],
    (err, result) => {
      if (err) {
        console.log("Error updating leads:", err);
        return res.status(500).json({ error: err.message });
      }

      res.json({
        message: "Lead Updated Successfully!",
      });
    }
  );
});


//DELETE A LEAD
app.delete('/leads/:id', verifyToken, authorize('admin'), (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM leads WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log('Delete Error : ', err)
      return res.status(500).json({ error: 'Error Deleting Lead!' })
    }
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
    res.json({ message: "Deleted successfully", deleted: result.affectedRows });
  });
});

//UPDATE ASSIGNED_TO LEADS
app.put("/leads/assign/:id", verifyToken, authorize('admin'), (req, res) => {
  const { id } = req.params;

  const { assigned_to } = req.body;

  const sql = 'UPDATE leads SET assigned_to = ? WHERE id = ?'

  db.query(sql, [assigned_to, id], (err, result) => {
    if (err) {
      console.log('Error returning user!', err)
      return res.status(500).json({ error: 'Error assigning user!' })
    }
    res.json({ message: 'User Assigned Successfully!' });
  })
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

  const sql = `CALL sp_create_followup(?,?,?,?,?,?,?,?,?)`;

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

              // 4️⃣ OPTIONAL: notify assigned user immediately
              db.query(
                `
  INSERT INTO notifications
  (user_id, title, message, status, reference_type, reference_id)
  VALUES (?, ?, ?, 'UNREAD', ?, ?)
  `,
                [
                  assigned_to,                 // WHO gets notification
                  "Follow-up Request",          // TITLE
                  message,                      // MESSAGE
                  "FOLLOWUP",                   // reference_type
                  followup_id                  // reference_id
                ]
              );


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
  const { id } = req.params;

  const sql = "SELECT * FROM tasks WHERE id = ?";

  db.query(sql, [id], (err, result) => {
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

// DOWNLOAD TASK FILE
app.get("/tasks/download/:filename", (req, res) => {
  const { filename } = req.params;
  // Check D drive first
  let filePath = path.join("D:/project_uploads/tasks", filename);

  if (!fs.existsSync(filePath)) {
    // Fallback to old location
    filePath = path.join(__dirname, "uploads", "tasks", filename);
  }

  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ error: "File not found" });
  }
});

// DOWNLOAD ALL TASK FILES (ZIP)
app.get("/tasks/download-all/:taskId", (req, res) => {
  const { taskId } = req.params;

  const sql = "SELECT attachments FROM tasks WHERE id = ?";
  db.query(sql, [taskId], async (err, result) => {
    if (err || result.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Prioritize file_paths (new), fallback to attachments (old) for transition
    // Use attachments for both legacy and new (JSON) data
    const filePaths = result[0].attachments
      ? JSON.parse(result[0].attachments || "[]")
      : [];

    if (filePaths.length === 0) {
      return res.status(404).json({ error: "No files found for this task" });
    }

    // Create zip
    const archive = archiver("zip", {
      zlib: { level: 9 }
    });

    res.attachment(`task_${taskId}_files.zip`);
    archive.pipe(res);

    // Helper to download from URL as a stream
    const downloadFromUrl = (url) => {
      return new Promise((resolve, reject) => {
        https.get(url, (response) => {
          if (response.statusCode === 200) {
            resolve(response);
          } else {
            reject(new Error(`Failed to download: ${response.statusCode}`));
          }
        }).on('error', reject);
      });
    };

    for (const fileData of filePaths) {
      try {
        if (typeof fileData === 'object' && fileData.url) {
          // Cloudinary object
          const stream = await downloadFromUrl(fileData.url);
          const filename = fileData.url.split('/').pop();
          archive.append(stream, { name: filename });
        } else if (typeof fileData === 'string') {
          if (fileData.startsWith('http')) {
            // Cloudinary direct URL
            const stream = await downloadFromUrl(fileData);
            const filename = fileData.split('/').pop();
            archive.append(stream, { name: filename });
          } else {
            // Local file
            const filename = fileData.split('/').pop();
            let fullPath = path.join("D:/project_uploads/tasks", filename);
            if (!fs.existsSync(fullPath)) {
              fullPath = path.join(__dirname, "uploads", "tasks", filename);
            }

            if (fs.existsSync(fullPath)) {
              archive.file(fullPath, { name: filename });
            } else {
              console.warn(`File not found: ${filename}`);
            }
          }
        }
      } catch (err) {
        console.error(`Error adding file to zip:`, err);
      }
    }

    archive.finalize();
  });
});



//ADD NEW TASK
app.post(
  "/tasks/add",
  verifyToken,
  authorize("admin"),
  upload.array("attachments", 5),
  async (req, res) => {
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

    try {
      const uploadResults = [];
      if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map(file => uploadStream(file.buffer, "tasks"));
        const uploadedFiles = await Promise.all(uploadPromises);
        uploadResults.push(...uploadedFiles);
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
          due_date || null,
          (assigned_to === '' || assigned_to === 'null' || !assigned_to) ? null : assigned_to,
          JSON.stringify(uploadResults)
        ],
        (err, result) => {
          if (err) {
            console.log("Task Insert Error:", err);
            return res.status(500).json({ error: "Failed to create task" });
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

          res.json({
            success: true,
            message: "Task added successfully",
            taskId,
            file_paths: uploadResults,
          });
        }
      );
    } catch (err) {
      console.error("Task Add Error:", err);
      res.status(500).json({ error: "Failed to add task" });
    }
  }
);




//EDIT TASK 
app.put(
  "/tasks/edit/:id",
  verifyToken,
  authorize("admin"),
  upload.array("attachments", 5),
  async (req, res) => {
    const { id } = req.params;

    const {
      title,
      description,
      status,
      priority,
      due_date,
      assigned_to,
    } = req.body;

    try {
      // 1. Get existing attachments for deletion handling
      db.query("SELECT attachments FROM tasks WHERE id = ?", [id], async (err, result) => {
        if (err || result.length === 0) {
          return res.status(404).json({ error: "Task not found" });
        }

        let existingFiles = [];
        try {
          existingFiles = req.body.existingAttachments
            ? JSON.parse(req.body.existingAttachments)
            : JSON.parse(result[0].attachments || "[]");
        } catch (e) {
          existingFiles = [];
        }

        // Deletion logic
        const dbFiles = JSON.parse(result[0].attachments || "[]");
        for (const file of dbFiles) {
          if (file.public_id && !existingFiles.some(ef => ef.public_id === file.public_id)) {
            await deleteFromCloudinary(file.public_id);
          }
        }

        // 2. Upload new files
        const newUploadResults = [];
        if (req.files && req.files.length > 0) {
          const uploadPromises = req.files.map(file => uploadStream(file.buffer, "tasks"));
          const uploadedFiles = await Promise.all(uploadPromises);
          newUploadResults.push(...uploadedFiles);
        }

        const finalPaths = [...existingFiles, ...newUploadResults];

        /* ✅ SQL Update */
        const sql = `
          UPDATE tasks
          SET 
            title = ?,
            description = ?,
            status = ?,
            priority = ?,
            due_date = ?,
            assigned_to = ?,
            attachments = ?,
            updated_at = NOW()
          WHERE id = ?
        `;

        const values = [
          title,
          description,
          status,
          priority,
          due_date || null,
          (assigned_to === '' || assigned_to === 'null' || !assigned_to) ? null : assigned_to,
          JSON.stringify(finalPaths),
          id
        ];

        db.query(sql, values, (err, result) => {
          if (err) {
            console.error("Error updating task:", err);
            return res.status(500).json({ error: "Failed to update task" });
          }

          /* ✅ UPDATE CALENDAR EVENT */
          db.query(`
            UPDATE calendar_events
            SET title = ?, start_datetime = ?, end_datetime = ?, priority = ?, user_id = ?
            WHERE reference_type = 'tasks' AND reference_id = ?
          `, [
            `Task: ${title}`,
            due_date,
            due_date,
            priority,
            assigned_to || req.user.id,
            id,
          ]);

          res.json({
            success: true,
            message: "Task updated successfully!",
            file_paths: finalPaths
          });
        });
      });
    } catch (err) {
      console.error("Task Edit Error:", err);
      res.status(500).json({ error: "Failed to update task" });
    }
  }
);


// DELETE TASK BY ID
app.delete(
  "/tasks/delete/:id",
  verifyToken,
  authorize("admin"),
  (req, res) => {
    const { id } = req.params;

    // 1️⃣ Delete related calendar events
    const deleteCalendarSql = `
      DELETE FROM calendar_events
      WHERE reference_type = 'tasks'
      AND reference_id = ?
    `;

    db.query(deleteCalendarSql, [id], (calErr) => {
      if (calErr) {
        console.error("Error deleting calendar event:", calErr);
        return res.status(500).json({
          success: false,
          error: "Failed to delete calendar events",
        });
      }

      // 2️⃣ Delete task
      const deleteTaskSql = "DELETE FROM tasks WHERE id = ?";

      db.query(deleteTaskSql, [id], (taskErr, result) => {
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
  const { id } = req.params;

  const sql = 'SELECT * from leads where id =?';

  db.query(sql, [id], (err, result) => {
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
  const { id } = req.params;
  const { status } = req.body;

  const sql = `CALL sp_update_lead_status(?, ?)`;

  db.query(sql, [id, status], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: err.message });
    }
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
// TASKS
//-------------------------

//GET ALL TASKS
app.get('/tasks/:id', verifyToken, (req, res) => {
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
app.put("/tasks/status/:taskId", verifyToken, upload.array("attachments", 5), async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  const allowedStatus = ["TO_DO", "PENDING", "IN_PROGRESS", "COMPLETED"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  try {
    // 1. Get existing file paths for deletion handling
    db.query("SELECT file_paths FROM tasks WHERE id = ?", [taskId], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Use existing file paths from frontend if provided (allows deletion)
      let existingFiles = [];
      try {
        existingFiles = req.body.existingAttachments
          ? JSON.parse(req.body.existingAttachments)
          : JSON.parse(result[0].file_paths || "[]");
      } catch (e) {
        existingFiles = [];
      }

      // Deletion logic
      const dbFiles = JSON.parse(result[0].file_paths || "[]");
      for (const file of dbFiles) {
        if (file.public_id && !existingFiles.some(ef => ef.public_id === file.public_id)) {
          await deleteFromCloudinary(file.public_id);
        }
      }

      // 2. Upload new files
      const newUploadResults = [];
      if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map(file => uploadStream(file.buffer, "tasks"));
        const uploadedFiles = await Promise.all(uploadPromises);
        newUploadResults.push(...uploadedFiles);
      }

      const finalPaths = [...existingFiles, ...newUploadResults];

      const sql = `
        UPDATE tasks
        SET status = ?, file_paths = ?, updated_at = NOW()
        WHERE id = ?
      `;

      db.query(sql, [status, JSON.stringify(finalPaths), taskId], (err, result) => {
        if (err) {
          console.error("Error updating task status:", err);
          return res.status(500).json({ error: "Error updating status!" });
        }

        res.json({ success: true, message: "Task status and files updated", file_paths: finalPaths });
      });
    });
  } catch (err) {
    console.error("Task Status Update Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//------------------------
// PROJECT REPORTS
//------------------------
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
        pr.file_paths,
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
    VALUES (?, ?, ?, ?, ?, 'UNREAD')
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

    console.log("BODY:", req.body);
    console.log("USER:", req.user);

    if (!report_id || !title || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = `
      INSERT INTO notifications 
      (user_id, title, message, reference_type, reference_id, status)
      SELECT 
        p.assigned_to, ?, ?, 'PROJECT_REPORT', pr.report_id, 'UNREAD'
      FROM project_reports pr
      JOIN projects p ON pr.project_id = p.project_id
      WHERE pr.report_id = ?
    `;

    db.query(sql, [title, message, report_id], (err, result) => {
      if (err) {
        console.error("Notification insert error:", err);
        return res.status(500).json({ error: "Notification insert failed" });
      }

      if (result.affectedRows === 0) {
        return res.status(400).json({ error: "Invalid report_id" });
      }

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
  const { id } = req.params;

  const sql = " SELECT id,user_id,title,message,reference_id,status,created_at FROM notifications WHERE user_id = ?"

  db.query(sql, [id], (err, result) => {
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
      p.file_paths,
      p.attachments,
      u2.name AS assigned_by_name,
      d.name AS assigned_by_designation,
      pr.status AS running_status
    FROM projects p
    LEFT JOIN users u2 ON p.assigned_by = u2.id
    LEFT JOIN designations d ON u2.designation = d.id
    LEFT JOIN project_reports pr
      ON p.project_id = pr.project_id
      AND pr.user_id = ?
      AND pr.end_time IS NULL
    WHERE p.assigned_to = ?
  `;

  db.query(sql, [userId, userId], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Error fetching projects!' });
    }
    res.json(result);
  });
});

// Add New Project + Calendar Sync
app.post("/admin/projects/add", verifyToken, authorize("admin"), upload.array("attachments", 5), async (req, res) => {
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

  try {
    const uploadResults = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map(file => uploadStream(file.buffer, "projects"));
      const uploadedFiles = await Promise.all(uploadPromises);
      uploadResults.push(...uploadedFiles);
    }

    const sql = `
      INSERT INTO projects 
      (project_name, description, company_name, phone,
       assigned_to, assigned_by, email, source, due_date, file_paths)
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
      JSON.stringify(uploadResults)
    ], (err, result) => {
      if (err) {
        console.error("DB Error in Project Add:", err);
        return res.status(500).json({ error: err.message });
      }

      const projectId = result.insertId;

      // ✅ Calendar Sync
      syncCalendarEvent({
        title: `Project Due: ${project_name}`,
        start_datetime: due_date,
        end_datetime: due_date,
        event_type: "PROJECT",
        user_id: assigned_to || assigned_by,
        reference_id: projectId,
        reference_type: "projects",
        status: "SCHEDULED"
      });

      res.status(201).json({
        success: true,
        message: "Project + Calendar Event Created",
        projectId,
        file_paths: uploadResults
      });
    });
  } catch (err) {
    console.error("Project Add Error:", err);
    res.status(500).json({ error: "Failed to add project" });
  }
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

    res.json({ success: true, message: 'Project assigned successfully' });
  });
});

// Update Project
app.put("/admin/projects/edit/:id", verifyToken, authorize("admin"), upload.array("attachments", 5), async (req, res) => {
  const { id } = req.params;
  const { project_name, due_date } = req.body;

  try {
    // 1. Get existing file_paths for deletion handling
    db.query("SELECT file_paths FROM projects WHERE project_id = ?", [id], async (err, result) => {
      if (err || result.length === 0) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Use existing files passed from frontend (which might be a subset of old ones after deletion)
      // Otherwise fallback to what's in DB
      let existingFiles = [];
      try {
        existingFiles = req.body.existingAttachments
          ? JSON.parse(req.body.existingAttachments)
          : JSON.parse(result[0].file_paths || "[]");
      } catch (e) {
        existingFiles = [];
      }

      // Deletion logic: If an original file is NOT in existingFiles, delete it from Cloudinary
      const dbFiles = JSON.parse(result[0].file_paths || "[]");
      for (const file of dbFiles) {
        if (file.public_id && !existingFiles.some(ef => ef.public_id === file.public_id)) {
          await deleteFromCloudinary(file.public_id);
        }
      }

      // 2. Upload new files
      const newUploadResults = [];
      if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map(file => uploadStream(file.buffer, "projects"));
        const uploadedFiles = await Promise.all(uploadPromises);
        newUploadResults.push(...uploadedFiles);
      }

      const finalPaths = [...existingFiles, ...newUploadResults];

      const sql = `
        UPDATE projects 
        SET project_name=?, due_date=?, file_paths=?
        WHERE project_id=?
      `;

      db.query(sql, [project_name, due_date, JSON.stringify(finalPaths), id], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // ✅ Update Calendar Event
        db.query(`
          UPDATE calendar_events
          SET title=?, start_datetime=?, end_datetime=?
          WHERE reference_type='projects'
            AND reference_id=?
        `, [
          `Project Due: ${project_name}`,
          due_date,
          due_date,
          id
        ]);

        res.json({
          success: true,
          file_paths: finalPaths
        });
      });
    });
  } catch (err) {
    console.error("Project Edit Error:", err);
    res.status(500).json({ error: "Failed to update project" });
  }
});

// DOWNLOAD PROJECT FILE
app.get("/admin/projects/download/:filename", verifyToken, authorize("admin"), (req, res) => {
  const { filename } = req.params;
  // Check new location first
  let filePath = path.join("D:/project_uploads/projects", filename);

  if (!fs.existsSync(filePath)) {
    // Fallback to old location if exists
    filePath = path.join(__dirname, "uploads", "projects", filename);
  }

  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ error: "File not found" });
  }
});

//DELETE PROJECT
app.delete("/admin/projects/:id", verifyToken, authorize("admin"), (req, res) => {

  const { id } = req.params;

  db.query(`DELETE FROM calendar_events
            WHERE reference_type='projects'
            AND reference_id=?`, [id]);

  db.query("DELETE FROM projects WHERE project_id=?", [id], (err) => {

    if (err) return res.status(500).json({ error: err.message });

    res.json({ success: true });
  });
});



//------------------
// PROJECT REPORTS
//------------------
// START PROJECT
// START PROJECT
app.post('/user/projects/start', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { project_id, description } = req.body;

  if (!project_id) {
    return res.status(400).json({ error: "Project ID is required" });
  }

  // 1. Check if user already has an active session
  db.query(
    "SELECT report_id FROM project_reports WHERE user_id = ? AND status = 'STARTED' AND end_time IS NULL",
    [userId],
    (checkErr, activeSessions) => {
      if (checkErr) return res.status(500).json({ error: "Database error" });

      if (activeSessions.length > 0) {
        return res.status(400).json({ error: "You already have a project session running. Please stop it first." });
      }

      // 2. Start new session
      const sql = `
        INSERT INTO project_reports 
        (project_id, user_id, start_time, start_description, status) 
        VALUES (?, ?, NOW(), ?, 'STARTED')
      `;

      db.query(sql, [project_id, userId, description || null], (err) => {
        if (err) {
          console.error("Start project error:", err);
          return res.status(500).json({ error: "Failed to start project" });
        }
        res.json({ success: true });
      });
    }
  );
});




//CLOSE PROJECT
app.post(
  "/user/projects/close",
  verifyToken,
  upload.array("attachments", 5),
  async (req, res) => {

    const { project_id, description } = req.body;
    const userId = req.user.id;

    if (!project_id) {
      return res.status(400).json({ error: "project_id required" });
    }

    try {
      // 1. Upload files to Cloudinary
      const uploadResults = [];
      if (req.files && req.files.length > 0) {
        const uploadPromises = req.files.map(file => uploadStream(file.buffer, "project_reports"));
        const uploadedFiles = await Promise.all(uploadPromises);
        uploadResults.push(...uploadedFiles);
      }

      // 2. Update project_reports to close the session
      db.query(
        `
        UPDATE project_reports
        SET end_time = NOW(),
            close_description = ?,
            status = 'CLOSED'
        WHERE project_id = ?
          AND user_id = ?
          AND status = 'STARTED'
          AND end_time IS NULL
        `,
        [description || null, project_id, userId],
        (err, result) => {

          if (err) return res.status(500).json({ error: "Close failed" });
          if (result.affectedRows === 0)
            return res.status(400).json({ error: "No active session" });

          // 3. Update file_paths with Cloudinary data
          db.query(
            `
            UPDATE project_reports
            SET file_paths = ?
            WHERE project_id = ?
              AND user_id = ?
            ORDER BY end_time DESC
            LIMIT 1
            `,
            [JSON.stringify(uploadResults), project_id, userId]
          );

          res.json({ success: true, files: uploadResults });
        }
      );
    } catch (error) {
      console.error("Project Close Error:", error);
      res.status(500).json({ error: "Failed to close project" });
    }
  }
);


// COMPLETE PROJECT (User)
// COMPLETE PROJECT (User)
app.put("/user/projects/complete/:id", verifyToken, upload.array("attachments", 5), async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Parse existing files (JSON array of objects or strings)
  let existingFiles = [];
  try {
    existingFiles = JSON.parse(req.body.existingAttachments || "[]");
  } catch (e) {
    existingFiles = [];
  }

  try {
    // 1. Upload new files
    const newUploadResults = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadStream(file.buffer, "projects")
      );
      const results = await Promise.all(uploadPromises);
      results.forEach((result) => newUploadResults.push(result));
    }

    // 2. Combine files
    const finalFiles = [...existingFiles, ...newUploadResults];

    // 3. Update Database
    const sql = "UPDATE projects SET status = 'COMPLETED', file_paths = ? WHERE project_id = ? AND assigned_to = ?";
    db.query(sql, [JSON.stringify(finalFiles), id, userId], (err, result) => {
      if (err) {
        console.error("Complete project error:", err);
        return res.status(500).json({ error: "Failed to complete project" });
      }
      res.json({ success: true, message: "Project marked as completed" });
    });
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    res.status(500).json({ error: "Failed to upload files" });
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

// DOWNLOAD REPORT FILE
app.get("/admin/reports/download/:filename", verifyToken, authorize("admin"), (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(reportDir, filename);

  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ error: "File not found" });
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
    VALUES (?, ?, ?, ?, ?, ?)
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
  const { id } = req.params;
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
  const { id } = req.params;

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
  const { id } = req.params;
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
      `INSERT INTO event_reminders (event_id, remind_at) VALUES (?, ?)`,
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

  let sql = `
    SELECT ce.*, u.name AS user_name
    FROM calendar_events ce
    JOIN users u ON ce.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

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
    VALUES (?, ?, ?, ?, ?)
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
          `INSERT INTO meeting_participants (meeting_id, user_id) VALUES ?`,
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
      db.query(
        `
        INSERT INTO notifications
        (user_id, title, message, status, reference_type, reference_id)
        SELECT
          id,
          'New Meeting Scheduled',
          ?,
          'UNREAD',
          'MEETING',
          ?
        FROM users
        WHERE role = 'user'
        `,
        [
          `Meeting "${title}" scheduled on ${meeting_date}`,
          meetingId
        ]
      );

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
  const { id } = req.params;

  // 1. Delete associated calendar event
  db.query(`DELETE FROM calendar_events WHERE reference_type='meetings' AND reference_id=?`, [id]);

  // 2. Delete meeting participants
  db.query(`DELETE FROM meeting_participants WHERE meeting_id=?`, [id]);

  // 3. Delete meeting
  db.query("DELETE FROM meetings WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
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
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["COMPLETED", "CANCELLED", "CLOSED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    // Update meetings table (status only; avoid updated_at in case column is missing)
    const sql = `UPDATE meetings SET status = ? WHERE id = ?`;

    db.query(sql, [status, id], (err, result) => {
      if (err) {
        console.error("Meeting status update error:", err);
        return res.status(500).json({ error: "Status update failed" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Meeting not found" });
      }

      // Update related calendar_events (non-blocking; same column name used when creating meeting)
      db.query(
        `UPDATE calendar_events SET status = ? WHERE reference_id = ? AND source_table = 'meetings'`,
        [status, id],
        (calErr) => {
          if (calErr) console.error("Calendar event status update (non-fatal):", calErr);
        }
      );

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
  const { id } = req.params;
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
  const { id } = req.params;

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
    VALUES (?, ?, ?, ?)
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
  const { id } = req.params;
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




const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))