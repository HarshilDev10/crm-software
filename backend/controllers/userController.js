const bcrypt = require("bcrypt");
const db = require("../config/db");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

// Always select safe columns so password hashes and reset OTPs are never sent to the frontend
const SAFE_USER_SELECT = `
  u.id,
  u.image,
  u.name,
  u.email,
  u.role,
  u.department,
  u.designation,
  u.gender,
  u.created_at,
  u.updated_at,
  d.name AS department_name,
  des.name AS designation_name
`;

// Fetch all employees (non-admin users) for admin management and dropdowns
async function getAllUsers(req, res) {
  try {
    const sql = `
      SELECT ${SAFE_USER_SELECT}
      FROM users u
      LEFT JOIN departments d ON u.department = d.department_id
      LEFT JOIN designations des ON u.designation = des.id
      WHERE u.role != 'admin'
      ORDER BY u.id DESC
    `;
    const [users] = await db.query(sql);
    return res.json(users);
  } catch (error) {
    console.error("Get Users Error:", error.message);
    return res.status(500).json({ error: "Error fetching users data!" });
  }
}

// Fetch employees filtered by role = 'user' (used by project assignment dropdown)
async function getRegularUsers(req, res) {
  try {
    const sql = `
      SELECT ${SAFE_USER_SELECT}
      FROM users u
      LEFT JOIN departments d ON u.department = d.department_id
      LEFT JOIN designations des ON u.designation = des.id
      WHERE u.role = 'user'
      ORDER BY u.name ASC
    `;
    const [users] = await db.query(sql);
    return res.json(users);
  } catch (error) {
    console.error("Get Admin Users Error:", error.message);
    return res.status(500).json({ error: "Error fetching users data!" });
  }
}

// Fetch a single user by ID (allowed for admins or the user requesting their own record)
async function getUserById(req, res) {
  try {
    const targetId = parseInt(req.params.id, 10);

    if (req.user.role !== "admin" && req.user.id !== targetId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const sql = `
      SELECT ${SAFE_USER_SELECT}
      FROM users u
      LEFT JOIN departments d ON u.department = d.department_id
      LEFT JOIN designations des ON u.designation = des.id
      WHERE u.id = ?
    `;
    const [rows] = await db.query(sql, [targetId]);
    return res.json(rows);
  } catch (error) {
    console.error("Get User By ID Error:", error.message);
    return res.status(500).json({ error: "Error fetching user!" });
  }
}

// Admin creates a new employee account
async function addUser(req, res) {
  try {
    const { name, email, password, department, designation, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const hashedPassword = await bcrypt.hash(String(password).trim(), 10);
    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file, "uploads/profile");
    }

    const sql = `
      INSERT INTO users (image, name, email, password, role, department, designation, gender)
      VALUES (?, ?, ?, ?, 'user', ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      imageUrl,
      String(name).trim(),
      String(email).trim().toLowerCase(),
      hashedPassword,
      department ? parseInt(department, 10) : null,
      designation ? parseInt(designation, 10) : null,
      gender || null,
    ]);

    return res.status(201).json({
      success: true,
      message: "User added successfully",
      userId: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Email already registered" });
    }
    console.error("Add User Error:", error.message);
    return res.status(500).json({ error: "Error adding user!" });
  }
}

// Admin updates an employee's details and optional profile image
async function updateUser(req, res) {
  try {
    const targetId = req.params.id;
    const { name, department, designation, gender } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Name is required" });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file, "uploads/profile");
    }

    let sql = "UPDATE users SET name = ?, department = ?, designation = ?, gender = ?";
    const params = [
      String(name).trim(),
      department ? parseInt(department, 10) : null,
      designation ? parseInt(designation, 10) : null,
      gender || null,
    ];

    if (imageUrl) {
      sql += ", image = ?";
      params.push(imageUrl);
    }

    sql += " WHERE id = ?";
    params.push(targetId);

    const [result] = await db.query(sql, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ success: true, message: "User updated successfully" });
  } catch (error) {
    console.error("Update User Error:", error.message);
    return res.status(500).json({ error: "Update failed" });
  }
}

// Admin deletes an employee (preventing admins from accidentally deleting themselves)
async function deleteUser(req, res) {
  try {
    const targetId = parseInt(req.params.id, 10);

    if (targetId === req.user.id) {
      return res.status(400).json({ success: false, error: "You cannot delete your own account" });
    }

    const [result] = await db.query("DELETE FROM users WHERE id = ?", [targetId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    return res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete User Error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to delete user" });
  }
}

// Return the logged-in user's full profile with department and designation names
async function getMyProfile(req, res) {
  try {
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
      LEFT JOIN departments d ON u.department = d.department_id
      LEFT JOIN designations des ON u.designation = des.id
      WHERE u.id = ?
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Profile not found" });
    }
    return res.json(rows[0]);
  } catch (error) {
    console.error("Profile Fetch Error:", error.message);
    return res.status(500).json({ error: "Error fetching profile!" });
  }
}

module.exports = {
  getAllUsers,
  getRegularUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  getMyProfile,
};

