const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getAllUsers,
  getRegularUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  getMyProfile,
} = require("../controllers/userController");

const router = express.Router();

// Logged-in user's own profile (must come before /users/:id)
router.get("/user/profile", verifyToken, getMyProfile);

// Admin user management routes
router.get("/users", verifyToken, authorize("admin"), getAllUsers);
router.get("/admin/users", verifyToken, authorize("admin"), getRegularUsers);
router.post("/users/add", verifyToken, authorize("admin"), upload.single("image"), addUser);
router.get("/users/:id", verifyToken, getUserById);
router.put("/users/:id", verifyToken, authorize("admin"), upload.single("image"), updateUser);
router.delete("/admin/users/:id", verifyToken, authorize("admin"), deleteUser);

module.exports = router;

