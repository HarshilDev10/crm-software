const twilio = require("twilio");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cron = require("node-cron");
const cookieParser = require('cookie-parser')
const saltRounds = 10;
const secretkey = 'HARSHIL10'

const app = express();
app.use(cors({
  origin:'http://localhost:5173',
  credentials:true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser())

//MY SQL CONNECTION

const db = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"Harshil@10",
    database:"crm",
    port:3306
})

db.connect((err) => {
    if(err){
        console.log('MySQL Connection Error : ',err)
        return;
    }
    console.log('MySQL Connected!')
})

//REGISTER USERS
app.post("/register",async (req, res) => {
  console.log("REQ BODY:", req.body);
    const { name, email, password, department, designation, gender } = req.body;


  if (!name || !email || !password) {
    return res.status(400).json({ error: "Required fields missing" });
  }
  
  try{
    const hashedPassword = await bcrypt.hash(password,saltRounds)
    const sql = `
    INSERT INTO users 
    (name, email, password, role, department, designation, gender)
    VALUES (?, ?, ?, 'user', ?, ?, ?)
    `;
    
    db.query(
    sql,
    [name, email, hashedPassword, department, designation, gender],
    (err, result) => {
      if (err) {
        console.log("MYSQL ERROR:", err);
        return res.status(500).json({ error: 'Failed to register !' });
      }
      res.json({ success: 'Registered Successfully!' });
    }
  );
} catch(err){
  console.log(err)
  return res.status(400).json({error:'Internal Server Error!'})
}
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

        const isMatch = await bcrypt.compare(password,user.password)
        

        if(!isMatch){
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
  secure: false,   // MUST be false on localhost
  sameSite: "lax"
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

//LOGOUT 
app.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/"
  });

  return res.status(200).json({ success: true });
});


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



//GET ALL USERS
app.get('/users',verifyToken,(req,res) => {
    const sql = "Select * from users";

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching users data!'})
        }
        res.json(result)
    })
})

//GET USER BY ID
app.get('/users/:id',(req,res)=>{
    const {id} = req.params;

    const sql = "SELECT * FROM users where id = ?"

    db.query(sql,[id],(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching user!'})
        }
        res.json(result)
    })
})

// UPDATE USER
app.put('/users/:id', verifyToken,authorize('admin'),(req, res) => {
  const { id } = req.params;
  const {
    name,
    email,
    password,
    role,
    department,
    designation,
    gender
  } = req.body;

  const sql = `
    UPDATE users
    SET 
      name = ?,
      email = ?,
      password = ?,
      role = ?,
      department = ?,
      designation = ?,
      gender = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [name, email, password, role, department, designation, gender, id],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error updating user!' });
      }
      res.json({ message: 'User updated successfully' });
    }
  );
});


//ADD USER
app.post('/users/add',verifyToken,authorize('admin'),(req,res) => {
    const sql = "INSERT INTO users (name,email,password,role,created_at,department,designation,gender) VALUES (?,?,?,'user',?,?,?,?);"

    db.query(sql,(err,result)=>{
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error Adding user!'})
        }
        res.json(result)
    })
})

//GET DEPARTMENT FOR USER
app.get('/departments',(req,res) => {
    const sql = "SELECT name,department_id from departments;";

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching departments!'})
        }
        res.json(result)
    })
})

//GET DEP WISE DESIGNATION
app.get("/designations/:id", (req, res) => {
  const {id} = req.params;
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
app.get("/leads/today", verifyToken,authorize('admin'),(req, res) => {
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

//GET CONVERTED LEADS 
app.get("/leads/converted", verifyToken,authorize('admin'),(req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'CONVERTED'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load converted leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET LOST LEADS
app.get("/leads/lost",verifyToken,authorize('admin'), (req, res) => {

  const sql = "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'LOST'";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("Error:", err);
      return res.status(500).json({ error: "Failed to load lost leads" });
    }
    res.json({ total: result[0].total });
  });
});

//GET PENDING LEADS
app.get("/leads/pending", verifyToken,authorize('admin'),(req, res) => {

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
app.get("/leads/total",verifyToken,authorize('admin'), (req, res) => {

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
app.get("/departments/total", verifyToken,authorize('admin'),(req, res) => {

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

app.get("/designations/sumup/total", verifyToken,authorize('admin'),(req, res) => {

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
app.get("/leads/recent",verifyToken,authorize('admin'),(req,res) => {

    const sql = 'SELECT * FROM leads ORDER BY id DESC LIMIT 3'

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Failed to load recent leads!'})
        }
        res.json(result)
    })
})

//GET LEADS INCREASE PERCENTAGE 
app.get('/leads/percentage', verifyToken,authorize('admin'),(req, res) => {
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
app.get("/leads/converted_percentage",verifyToken,authorize('admin'), (req, res) => {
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
app.get("/leads/lost_percentage", verifyToken,authorize('admin'),(req, res) => {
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
app.get('/admin/contacts',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT * FROM contacts ORDER BY created_at DESC";

    db.query(sql,(err,data) => {
        if (err) {
            console.log(err);
            return res.status(500).json({error:'Database Error!'})
        }
        res.json(data);
    })
})

//ADD NEW CONTACT
app.post('/admin/contacts',verifyToken,authorize('admin'),(req,res) => {
    const { name,email,phone,company,status} = req.body;

    const sql = "INSERT INTO contacts (name,email,phone,company,status) Values (?,?,?,?,?)";

    db.query(sql,[name, email, phone, company, status], (err, result) => {
        if(err){
            console.log(err);
            return res.status(500).json({error: "Database Error!"})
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
app.delete('/admin/contacts/:id',verifyToken,authorize('admin'),(req,res) => {
    const sql = "DELETE FROM contacts WHERE id = ?"

    db.query(sql,[id],(err,result) =>{
        if(err){
            console.log('Delete Error :',err)
            return res.status(500).json({error:'Failed to delete!'})
        }
        res.json({message:'Contact Deleted Successfully!'})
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
app.post("/admins/departments",verifyToken,authorize('admin'),(req,res) => {
    const {name,description,status} = req.body;

    const sql = "INSERT into departments (name,description,status) Values (?,?,?)";

    db.query(sql,[name,description,status],(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Failed to add department!'})
        }
        res.json({
            name,
            description,
            status
        })
    })

})

//EDIT DEPARTMENT
app.put("/admins/departments/:id",verifyToken,authorize('admin'), (req, res) => {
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
app.delete('/admins/departments/:id',verifyToken,authorize('admin'),(req,res) => {
    const {id} = req.params;

    const sql = "DELETE FROM departments where department_id=?"

    db.query(sql, [id], (err,result) => {
        if(err){
            console.log("Error Deleting Department",err)
            return res.status(500).json({message:'Failed to Delete department!'})
        }
        res.json({message:"Department Deleted Successfully!"})
    })
})

//-----------------------
//DESIGNATIONS
//-----------------------

//GET ALL DESIGNATIONS
app.get("/admins/designations", verifyToken,authorize('admin'),(req, res) => {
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
app.post("/admins/designations",verifyToken,authorize('admin'),(req,res) => {
    const {name,department_id,status} = req.body;

    const sql = "INSERT into designations (name,department_id,status) Values (?,?,?)";

    db.query(sql,[name,department_id,status],(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Failed to add designations!'})
        }
        res.json({
            name,
            department_id,
            status
        })
    })

})

//EDIT DEPARTMENT
app.put("/admins/designations/:id",verifyToken,authorize('admin'), (req, res) => {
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
app.delete('/admins/designations/:id',verifyToken,authorize('admin'),(req,res) => {
    const {id} = req.params;

    const sql = "DELETE FROM designations where id=?"

    db.query(sql, [id], (err,result) => {
        if(err){
            console.log("Error Deleting Designation",err)
            return res.status(500).json({message:'Failed to Delete designation!'})
        }
        res.json({message:"Designation Deleted Successfully!"})
    })
})

//-----------------------------
//LEADS
//-----------------------------


//GET ALL LEADS
app.get('/leads',verifyToken, (req, res) => {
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
app.post('/leads',verifyToken,authorize('admin'),(req,res) => {
    const {name,company,email,phone,lead_source,lead_status,priority,description} = req.body;

    const sql = 'INSERT into leads (name,company,email,phone,lead_source,lead_status,priority,description) VALUES (?,?,?,?,?,?,?,?)';

    db.query(sql, [name,company,email,phone,lead_source,lead_status,priority,description],(err,result) => {
        if(err){
            console.log('Error Adding Lead :',err)
            return res.status(500).json({error:'Error Adding Leads!'})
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
app.put('/leads/:id',verifyToken,authorize('admin'),(req,res) => {
    const {id} = req.params
    const {name,company,email,phone,lead_source,lead_status,priority,description,assigned_to} = req.body;

    const sql = 'UPDATE leads SET name = ? , company = ? , email =? , phone = ?, lead_source = ? , lead_status = ?, priority = ? , description = ? , assigned_to = ? WHERE id = ?'

    db.query(sql,[name,company,email,phone,lead_source,lead_status,priority,description,assigned_to], (err,result) => {
        if(err){
            console.log('Error updating leads :',err)
            return res.status(500).json({error:'Error Updating Leads!'})
        }
        res.json({
            message:'Lead Updated Successfully!',
            name,
            company,
            email,
            phone,
            lead_source,
            lead_status,
            priority,
            description,
            assigned_to
        })
    })
})

//DELETE A LEAD
app.delete('/leads/:id',verifyToken,authorize('admin'),(req,res) => {
    const {id} = req.params;

    const sql = 'DELETE FROM leads WHERE id = ?';

    db.query(sql,[id],(err,result) => {
        if(err){
            console.log('Delete Error : ',err)
            return res.status(500).json({error:'Error Deleting Lead!'})
        }
        res.json({
            message:'Lead Deleted Successfully!'
        })
    })
})

//DELETE MULTIPLE LEADS
app.post("/leads/delete_many",verifyToken,authorize('admin'), (req, res) => {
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
app.put("/leads/assign/:id",verifyToken,authorize('admin'),(req,res) => {
    const {id} = req.params;

    const {assigned_to} = req.body;

    const sql = 'UPDATE leads SET assigned_to = ? WHERE id = ?'

    db.query(sql,[assigned_to,id],(err,result) => {
        if(err){
            console.log('Error returning user!',err)
            return res.status(500).json({error:'Error assigning user!'})
        }
        res.json({message:'User Assigned Successfully!'});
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

  const sql = `
    CALL sp_create_followup(?,?,?,?,?,?,?,?,?)
  `;

  db.query(
    sql,
    [
      lead_id,
      lead_name,
      company,
      followup_type,
      assigned_to,
      followup_date,
      next_followup_date,
      notes,
      lead_status
    ],
    (err) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true });
    }
  );
});


//GET ALL FOLLOWUPS
app.get('/admin/followups',(req,res)=>{
  const sql = "SELECT followups.*,users.name As assigned_user_name FROM followups LEFT JOIN users ON followups.assigned_to = users.id "

  db.query(sql,(err,result)=>{
    if(err){
      console.log(err)
      return res.status(500).json({error:'Error fetching data!'})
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
app.get('/tasks/total',verifyToken,authorize('admin'),(req,res) => {
    
    const sql = "SELECT COUNT(*) AS total FROM tasks";

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error: 'Error fetching total tasks!'})
        }
        res.json({ total: result[0].total})
    })
})

//GET COMPLETED TASKS
app.get('/tasks/completed',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT COUNT(*) As completed FROM tasks WHERE status = 'COMPLETED';"

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error: 'Error fetching completed tasks!'})
        }
        res.json({ completed: result[0].completed})
    })
})

//GET IN_PROGRESS TASKS
app.get('/tasks/in_progress',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT COUNT(*) As in_progress FROM tasks WHERE status = 'IN_PROGRESS';"

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error: 'Error fetching completed tasks!'})
        }
        res.json({ in_progress: result[0].in_progress})
    })
})

//GET OVERDUE TASKS
app.get('/tasks/overdues',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT COUNT(*) As overdue FROM tasks WHERE due_date < CURDATE() AND status != 'COMPLETED'; "

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error: 'Error fetching overdue tasks!'})
        }
        res.json({ overdue: result[0].overdue})
    })
})

//GET TO DO TASKS
app.get('/tasks',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT * FROM tasks WHERE status = 'TO_DO';"

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching task!'})
        }
        res.json(result)
    })
})

//GET IN_PROGRESS TASK DATA
app.get('/tasks/inProgress',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT * FROM tasks WHERE status = 'IN_PROGRESS' "

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching in_progress task!'})
        }
        res.json(result)
    })

})

//GET COMPLETED TASK DATA
app.get('/tasks/completedData',verifyToken,authorize('admin'),(req,res) => {
    const sql = "SELECT * FROM tasks WHERE status = 'COMPLETED' "

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching completed task!'})
        }
        res.json(result)
    })

})
//GET TASK BY ID
app.get("/tasks/:id", verifyToken,(req, res) => {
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



//ADD NEW TASK
app.post('/tasks/add', verifyToken, authorize('admin'), (req, res) => {
  const userId = req.user.id; // ✅ FIXED

  const {
    title,
    description,
    status,
    priority,
    due_date,
    assigned_to
  } = req.body;

  if (!title || !due_date) {
    return res.status(400).json({ error: "Title and due date are required" });
  }

  const taskSql = `
    INSERT INTO tasks
    (title, description, status, priority, due_date, assigned_to)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    taskSql,
    [title, description, status, priority, due_date, assigned_to || null],
    (err, result) => {
      if (err) {
        console.log("Error adding task:", err);
        return res.status(500).json({ error: "Error adding task" });
      }

      const taskId = result.insertId;

      // ✅ CREATE CALENDAR EVENT (SAFE)
      const calendarSql = `
        INSERT INTO calendar_events
        (title, start_datetime, end_datetime, event_type, priority, user_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      db.query(
        calendarSql,
        [
          `Task: ${title}`,
          due_date,
          due_date,
          'TASK',
          priority || 'MEDIUM',
          assigned_to || userId // ✅ assign to user if selected
        ],
        (calErr) => {
          if (calErr) {
            console.log("Calendar insert error:", calErr);
          }
        }
      );

      res.json({
        success: true,
        message: "Task added successfully",
        taskId
      });
    }
  );
});


//EDIT TASK 
app.put("/tasks/edit/:id",verifyToken,authorize('admin'), (req, res) => {
  const { id } = req.params;

  const {
    title,
    description,
    status,
    priority,
    due_date,
    assigned_to,
  } = req.body;

  const sql = `
    UPDATE tasks
    SET 
      title = ?,
      description = ?,
      status = ?,
      priority = ?,
      due_date = ?,
      assigned_to = ?,
      updated_at = NOW()
    WHERE id = ?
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
      id,
    ],
    (err, result) => {
      if (err) {
        console.error("Error updating task:", err);
        return res.status(500).json({ error: "Failed to update task" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Task not found" });
      }

      res.json({ success: true, message: "Task updated successfully" });
    }
  );
  // UPDATE TASK CALENDAR EVENT
const updateCalendarSql = `
  UPDATE calendar_events
  SET start_datetime = ?, end_datetime = ?
  WHERE user_id = ? AND title = ?
`;

db.query(updateCalendarSql, [
  due_date,
  due_date,
  userId,
  `Task: ${title}`
]);

});


// DELETE TASK BY ID
app.delete("/tasks/delete/:id",verifyToken,authorize('admin'), (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM tasks WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log("Delete Error:", err);
            return res.status(500).json({ error: "Failed to delete task!" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Task not found!" });
        }

        res.json({ message: "Task deleted successfully!" });
    });

    // DELETE TASK CALENDAR EVENT
db.query(
  `DELETE FROM calendar_events WHERE user_id = ? AND event_type = 'TASK'`,
  [req.user.id]
);


});

//------------------------
// USER DASHBOARD
//------------------------
app.put("/leads/start", verifyToken,(req, res) => {
  const leadId = req.params;

  const sql = `UPDATE leads SET updated_at = NOW(), lead_status='IN_PROGRESS' WHERE id = ?`;

  db.query(sql, [leadId], (err, result) => {
    if (err) return res.status(500).json({ error: "Failed to update work start" });
    res.json({ success: true });
  });
});

app.get("/user/leads",verifyToken, (req, res) => {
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
app.get('/leads/:id',verifyToken,(req,res) =>{
    const {id} = req.params;

    const sql = 'SELECT * from leads where id =?';

    db.query(sql,[id],(err,result)=>{
        if(err){
            console.log(err)
            res.status(500).json({error:'Error fetching lead data!'})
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
app.get("/reports/active",verifyToken, (req, res) => {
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
app.get('/user/profile', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = 'SELECT id, name, email, role, department, designation, gender FROM users WHERE id = ?';

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log('Error fetching user!', err);
      return res.status(500).json({ error: 'Error fetching user details!' });
    }
    res.json(result[0]);
  });
});


//-------------------------
// TASKS
//-------------------------

//GET ALL TASKS
app.get('/tasks/:id',verifyToken,(req,res) => {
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
app.get("/tasks/view/:taskId",verifyToken, (req, res) => {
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
app.put("/tasks/status/:taskId",verifyToken, (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  const allowedStatus = ["TO_DO", "PENDING", "IN_PROGRESS", "COMPLETED"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }

  const sql = `
    UPDATE tasks
    SET status = ?, updated_at = NOW()
    WHERE id = ?
  `;

  db.query(sql, [status, taskId], (err, result) => {
    if (err) {
      console.log("Error updating task status:", err);
      return res.status(500).json({ error: "Error updating status!" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found!" });
    }

    res.json({ success: true, message: "Task status updated" });
  });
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

        pr.user_id,
        u.name AS user_name,

        pr.start_time AS started_at,
        pr.end_time AS closed_at,

        pr.start_description,
        pr.close_description,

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
app.get("/notifications/user/:id",verifyToken,(req,res)=>{
    const {id} = req.params;

    const sql = " SELECT id,user_id,title,message,reference_id,status,created_at FROM notifications WHERE user_id = ?"

    db.query(sql,[id],(err,result)=>{
        if(err) return res.status(500).json(err);
        res.json(result)
    })
})


//MAIL COUNT
app.get('/mails/:id',verifyToken,(req,res) => {
    const {id} = req.params;

    const sql = "SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND status = 'UNREAD'"

    db.query(sql,[id],(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error getting message count!'})
        }
        res.json({total: result[0].total})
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
app.get('/admin/projects',verifyToken,authorize('admin'),(req,res) => {
  const sql = `
      SELECT 
        p.*,
        u1.name AS assigned_to_name
      FROM projects p
      LEFT JOIN users u1 ON p.assigned_to = u1.id
    `;

  db.query(sql,(err,result)=>{
    if(err){
    console.log(err)
    return res.status(500).json({error:'Error fetching projects!'})
  }
  res.json(result)
  })
})

// GET PROJECTS BY USER (WITH RUNNING STATUS)
app.get('/user/projects', verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      p.*,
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



//Assign Projects
app.put('/admin/projects/assign',verifyToken,authorize('admin'),(req,res) => {
  const {user_id, project_id} = req.body;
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

//------------------
// PROJECT REPORTS
//------------------
// START PROJECT
app.post('/user/projects/start', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { project_id, description } = req.body;

  db.query(
    "CALL sp_start_project(?,?,?)",
    [project_id, userId, description],
    (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true });
    }
  );
});



//CLOSE PROJECT
app.post('/user/projects/close', verifyToken, (req, res) => {
  const { project_id, description } = req.body;

  if (!project_id) {
    return res.status(400).json({
      error: "project_id is required"
    });
  }

  const sql = `CALL sp_close_project(?, ?)`;

  db.query(sql, [project_id, description || null], (err) => {
    if (err) {
      console.error("Project close error:", err);

      // Stored procedure custom errors
      if (err.sqlState === "45000") {
        return res.status(400).json({
          error: err.message
        });
      }

      return res.status(500).json({
        error: "Failed to close project"
      });
    }

    res.json({
      success: true,
      message: "Project closed successfully"
    });
  });
});




//GET ALL USERS with User Roles
app.get('/admin/users',verifyToken,(req,res) => {
    const sql = "Select * from users where role = 'user'";

    db.query(sql,(err,result) => {
        if(err){
            console.log(err)
            return res.status(500).json({error:'Error fetching users data!'})
        }
        res.json(result)
    })
})

//-----------------
// CALENDAR
//-----------------

// GET LOGGED-IN USER CALENDAR EVENTS
app.get("/user/calendar/events", verifyToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT id, title, start_datetime, end_datetime
    FROM calendar_events
    WHERE user_id = ?
    ORDER BY start_datetime ASC
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.log("Calendar fetch error:", err);
      return res.status(500).json({ error: "Failed to fetch calendar events" });
    }

    res.json(result);
  });
});



// CREATE CALENDAR EVENT
app.post('/user/calendar/events', verifyToken, (req, res) => {
  const userId = req.user.id; // ✅ REQUIRED
  const { title, start_datetime, end_datetime, event_type, priority } = req.body;

  const sql = `
    INSERT INTO calendar_events
    (title, start_datetime, end_datetime, event_type, priority, user_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [title, start_datetime, end_datetime, event_type, priority, userId],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: "Error creating event" });
      }

      const eventId = result.insertId;

      const remindAt = new Date(
        new Date(start_datetime).getTime() - 15 * 60000
      );

      db.query(
        `INSERT INTO event_reminders (event_id, remind_at) VALUES (?, ?)`,
        [eventId, remindAt],
        (err) => {
          if (err) console.log("Reminder insert error", err);
        }
      );

      // ✅ ONE response only
      res.json({ success: true, message: "Event created" });
    }
  );
});


// UPDATE CALENDAR EVENT
app.put('/user/calendar/events/:id', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const {
    title,
    description,
    start_datetime,
    end_datetime,
    status,
    priority
  } = req.body;

  const sql = `
    UPDATE calendar_events
    SET title = ?, description = ?, start_datetime = ?, end_datetime = ?, status = ?, priority = ?
    WHERE id = ? AND user_id = ?
  `;

  db.query(
    sql,
    [
      title,
      description,
      start_datetime,
      end_datetime,
      status,
      priority,
      id,
      userId
    ],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error updating event' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }

      res.json({
        success: true,
        message: 'Event updated successfully'
      });
    }
  );
});

// DELETE CALENDAR EVENT
app.delete('/user/calendar/events/:id', verifyToken, (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const sql = `
    DELETE FROM calendar_events
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [id, userId], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ error: 'Error deleting event' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  });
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
    SELECT ce.*, u.name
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

cron.schedule("* * * * *", () => {
  const sql = `
    SELECT er.id, ce.user_id, ce.title
    FROM event_reminders er
    JOIN calendar_events ce ON er.event_id = ce.id
    WHERE er.remind_at <= NOW()
    AND er.is_sent = 0
  `;

  db.query(sql, (err, reminders) => {
    if (err) {
      console.log("Cron error", err);
      return;
    }

    reminders.forEach((r) => {
      // INSERT NOTIFICATION
      db.query(
  `
  INSERT INTO notifications
  (user_id, title, message, status, reference_type, reference_id)
  VALUES (?, ?, ?, 'UNREAD', ?, ?)
  `,
  [
    r.user_id,
    "Event Reminder",
    `Reminder: ${r.title}`,
    "CALENDAR",
    r.event_id
  ]
);


      // MARK REMINDER AS SENT
      db.query(
        `UPDATE event_reminders SET is_sent = 1 WHERE id = ?`,
        [r.id]
      );
    });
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

      const meetingId = result.insertId;

      /* INSERT PARTICIPANTS */
      if (participants?.length) {
        const values = participants.map(u => [meetingId, u]);
        db.query(
          `INSERT INTO meeting_participants (meeting_id, user_id) VALUES ?`,
          [values]
        );
      }

      /* CALENDAR EVENT (FIXED: NO DURATION) */
      db.query(
        `
        INSERT INTO calendar_events
        (title, start_datetime, end_datetime, event_type, priority, user_id)
        VALUES (?, ?, ?, 'MEETING', 'MEDIUM', ?)
        `,
        [
          `Meeting: ${title}`,
          meeting_date,
          meeting_date,
          createdBy
        ]
      );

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

      res.json({ success: true });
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



//FETCH MY MEETING(USER)
// GET USER MEETINGS
app.get(
  "/user/meetings",
  verifyToken,
  (req, res) => {
    const sql = `
      SELECT 
        id,
        title,
        agenda,
        meeting_date,
        meet_link,
        created_at
      FROM meetings
      ORDER BY meeting_date ASC
    `;

    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        return res
          .status(500)
          .json({ error: "Failed to load meetings" });
      }

      res.json(result);
    });
  }
);

//UPDATE MEETING STATUS
// UPDATE MEETING STATUS (COMPLETED / CANCELLED)
app.put(
  "/meetings/status/:id",
  verifyToken,
  (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["COMPLETED", "CANCELLED"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const sql = `
      UPDATE meetings
      SET status = ?, updated_at = NOW()
      WHERE id = ?
    `;

    db.query(sql, [status, id], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ error: "Status update failed" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Meeting not found" });
      }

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


//TWILIO CALL

// app.post("/crm/call/start", verifyToken, async (req, res) => {
//   try {
//     const agentId = req.user.id;
//     const { leadId } = req.body;

//     // 1️⃣ Get lead phone (customer)
//     const [leadRows] = await db
//       .promise()
//       .query("SELECT phone FROM leads WHERE id = ?", [leadId]);

//     if (!leadRows.length) {
//       return res.status(404).json({ error: "Lead not found" });
//     }

//     const customerNumber = leadRows[0].phone;

//     // 2️⃣ Agent phone (from env for now)
//     const agentPhone = process.env.AGENT_PHONE;

//     if (!agentPhone) {
//       return res.status(400).json({ error: "Agent phone not configured" });
//     }

//     // 3️⃣ Start Twilio call
//     const call = await client.calls.create({
//       twiml: `
//         <Response>
//           <Dial>${customerNumber}</Dial>
//         </Response>
//       `,
//       to: agentPhone,
//       from: process.env.TWILIO_PHONE_NUMBER,
//       statusCallback: "https://overflowable-ryan-untenuous.ngrok-free.dev",
//       statusCallbackEvent: ["initiated", "answered", "completed"]
//     });

//     // 4️⃣ Log call
//     await db.promise().query(
//       "INSERT INTO calls (agent_id, customer_number, call_sid, status) VALUES (?,?,?,?)",
//       [agentId, customerNumber, call.sid, "INITIATED"]
//     );

//     res.json({ success: true });
//   } catch (err) {
//     console.error("Call error:", err);
//     res.status(500).json({ error: "Call failed" });
//   }
// });




app.listen(5000,()=>console.log('Server running on port 5000'))