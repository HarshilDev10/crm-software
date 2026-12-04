const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getDesignationsByDepartment,
  getAdminDesignations,
  addDesignation,
  updateDesignation,
  deleteDesignation,
  exportDesignations,
} = require("../controllers/designationController");

const router = express.Router();

// Public dropdown endpoint for registration form (filtered by department ID)
router.get("/designations/:id", getDesignationsByDepartment);

// Admin designation management routes
router.get("/admins/designations", verifyToken, authorize("admin"), getAdminDesignations);
router.post("/admins/designations", verifyToken, authorize("admin"), addDesignation);
router.put("/admins/designations/:id", verifyToken, authorize("admin"), updateDesignation);
router.delete("/admins/designations/:id", verifyToken, authorize("admin"), deleteDesignation);
router.get("/admins/designations/export", verifyToken, authorize("admin"), exportDesignations);

module.exports = router;

