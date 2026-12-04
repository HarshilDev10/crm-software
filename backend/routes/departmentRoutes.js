const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getPublicDepartments,
  getAdminDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  exportDepartments,
} = require("../controllers/departmentController");

const router = express.Router();

// Public dropdown endpoint for registration form
router.get("/departments", getPublicDepartments);

// Admin department management routes
router.get("/admins/departments", verifyToken, authorize("admin"), getAdminDepartments);
router.post("/admins/departments", verifyToken, authorize("admin"), addDepartment);
router.put("/admins/departments/:id", verifyToken, authorize("admin"), updateDepartment);
router.delete("/admins/departments/:id", verifyToken, authorize("admin"), deleteDepartment);
router.get("/admins/departments/export", verifyToken, authorize("admin"), exportDepartments);

module.exports = router;

