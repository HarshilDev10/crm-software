const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { getJwtSecret, getCookieOptions } = require("../middleware/authMiddleware");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { sendOtpEmail } = require("../utils/mailer");

const SALT_ROUNDS = 10;

// Register a new employee account (public self-signup always creates role = 'user')
async function register(req, res) {
  try {
    const { name, email, password, department, designation, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password).trim();

    if (cleanPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const departmentId = department ? parseInt(department, 10) : null;
    const designationId = designation ? parseInt(designation, 10) : null;

    // Hash the plain-text password before storing it so passwords are never saved in readable form
    const hashedPassword = await bcrypt.hash(cleanPassword, SALT_ROUNDS);

    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file, "uploads/profile");
    }

    const sql = `
      INSERT INTO users (name, email, password, role, department, designation, gender, image)
      VALUES (?, ?, ?, 'user', ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      cleanName,
      cleanEmail,
      hashedPassword,
      departmentId,
      designationId,
      gender || null,
      imageUrl,
    ]);

    return res.status(201).json({
      success: true,
      message: "Registered Successfully!",
      userId: result.insertId,
      image: imageUrl,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Email already registered" });
    }
    console.error("Register Error:", error.message);
    return res.status(500).json({ error: "Failed to register!" });
  }
}

// Verify email + password, create a JWT, and store it in an HTTP-only cookie
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    const [users] = await db.query("SELECT * FROM users WHERE LOWER(email) = ?", [cleanEmail]);
    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(cleanPassword, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Sign a short-lived token containing only non-sensitive identity claims
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      getJwtSecret(),
      { expiresIn: "1d" }
    );

    res.cookie("token", token, {
      ...getCookieOptions(req),
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({ message: "Server error during login" });
  }
}

// Clear the authentication cookie when the user logs out
function logout(req, res) {
  res.clearCookie("token", getCookieOptions(req));
  return res.status(200).json({ success: true, message: "Logged out successfully" });
}

// Return the currently authenticated user's safe profile details
async function getMe(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, role, image, department, designation, gender FROM users WHERE id = ?",
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "User account no longer exists" });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error("GetMe Error:", error.message);
    return res.status(500).json({ message: "Failed to verify user session" });
  }
}

// Quietly check whether a valid session cookie exists without causing a 401 console error on login pages
async function getSession(req, res) {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    return res.json({ authenticated: false, user: null });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const [rows] = await db.query(
      "SELECT id, name, email, role, image, department, designation, gender FROM users WHERE id = ?",
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.json({ authenticated: false, user: null });
    }

    return res.json({ authenticated: true, user: rows[0] });
  } catch {
    return res.json({ authenticated: false, user: null });
  }
}

// Allow a logged-in user to change their own password after verifying the old one
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }

    if (String(newPassword).trim().length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const [users] = await db.query("SELECT id, password FROM users WHERE id = ?", [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(String(currentPassword).trim(), users[0].password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const hashedPassword = await bcrypt.hash(String(newPassword).trim(), SALT_ROUNDS);
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, req.user.id]);

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Change Password Error:", error.message);
    return res.status(500).json({ message: "Failed to update password" });
  }
}

// Step 1 of Forgot Password: generate a 6-digit OTP valid for 10 minutes and email it
async function forgotPassword(req, res) {
  try {
    const cleanEmail = req.body.email ? String(req.body.email).trim().toLowerCase() : "";
    if (!cleanEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const [users] = await db.query("SELECT id FROM users WHERE LOWER(email) = ?", [cleanEmail]);
    if (users.length === 0) {
      return res.status(404).json({ message: "User with this email does not exist" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await db.query("UPDATE users SET reset_otp = ?, otp_expiry = ? WHERE id = ?", [
      otp,
      expiry,
      users[0].id,
    ]);

    await sendOtpEmail(cleanEmail, otp);
    return res.json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);
    return res.status(500).json({ message: "Failed to send OTP email" });
  }
}

// Step 2 of Forgot Password: confirm the OTP matches and has not expired
async function verifyOtp(req, res) {
  try {
    const cleanEmail = req.body.email ? String(req.body.email).trim().toLowerCase() : "";
    const otp = req.body.otp ? String(req.body.otp).trim() : "";

    if (!cleanEmail || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const [rows] = await db.query(
      "SELECT id FROM users WHERE LOWER(email) = ? AND reset_otp = ? AND otp_expiry > NOW()",
      [cleanEmail, otp]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    return res.json({ success: true, message: "OTP verified successfully" });
  } catch (error) {
    console.error("Verify OTP Error:", error.message);
    return res.status(500).json({ message: "Failed to verify OTP" });
  }
}

// Step 3 of Forgot Password: verify OTP again, save hashed new password, and clear OTP
async function resetPassword(req, res) {
  try {
    const cleanEmail = req.body.email ? String(req.body.email).trim().toLowerCase() : "";
    const otp = req.body.otp ? String(req.body.otp).trim() : "";
    const newPassword = req.body.newPassword ? String(req.body.newPassword).trim() : "";

    if (!cleanEmail || !otp || !newPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const [rows] = await db.query(
      "SELECT id FROM users WHERE LOWER(email) = ? AND reset_otp = ? AND otp_expiry > NOW()",
      [cleanEmail, otp]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "Session expired or invalid. Please try again." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await db.query(
      "UPDATE users SET password = ?, reset_otp = NULL, otp_expiry = NULL WHERE id = ?",
      [hashedPassword, rows[0].id]
    );

    return res.json({ success: true, message: "Password reset successful! You can now login." });
  } catch (error) {
    console.error("Reset Password Error:", error.message);
    return res.status(500).json({ message: "Failed to reset password" });
  }
}

module.exports = {
  register,
  login,
  logout,
  getMe,
  getSession,
  changePassword,
  forgotPassword,
  verifyOtp,
  resetPassword,
};

