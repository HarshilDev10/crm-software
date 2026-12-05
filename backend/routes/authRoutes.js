const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken } = require("../middleware/authMiddleware");
const {
  register,
  login,
  logout,
  getMe,
  getSession,
  changePassword,
  forgotPassword,
  verifyOtp,
  resetPassword,
} = require("../controllers/authController");

const router = express.Router();

// Public authentication routes
router.post("/register", upload.single("image"), register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);

// Quiet session status check (returns 200 { authenticated: false } when logged out)
router.get("/auth/session", getSession);

// Authenticated session routes
router.get("/me", verifyToken, getMe);
router.put("/auth/change-password", verifyToken, changePassword);

module.exports = router;

