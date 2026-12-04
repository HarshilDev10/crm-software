const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken } = require("../middleware/authMiddleware");
const {
  register,
  login,
  logout,
  getMe,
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

// Authenticated session routes
router.get("/me", verifyToken, getMe);
router.put("/auth/change-password", verifyToken, changePassword);

module.exports = router;

