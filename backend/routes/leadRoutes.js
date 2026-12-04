const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getAllLeads,
  getUserLeads,
  getLeadById,
  addLead,
  updateLead,
  deleteLead,
  deleteMultipleLeads,
  assignLead,
  updateLeadStatus,
  startLeadWork,
  exportLeads,
} = require("../controllers/leadController");

const router = express.Router();

// Static and action routes must appear before /leads/:id
router.get("/user/leads", verifyToken, getUserLeads);
router.get("/export/leads", verifyToken, authorize("admin"), exportLeads);
router.post("/leads/delete_many", verifyToken, authorize("admin"), deleteMultipleLeads);
router.put("/leads/assign/:id", verifyToken, authorize("admin"), assignLead);
router.put("/leads/status/:id", verifyToken, updateLeadStatus);
router.put("/leads/start", verifyToken, startLeadWork);
router.put("/leads/start/:id", verifyToken, startLeadWork);

// Legacy endpoint called on MyLeads mount (returns empty array safely since 'reports' table is unused)
router.get("/reports/active", verifyToken, (req, res) => res.json([]));

// Standard Lead CRUD routes
router.get("/leads", verifyToken, authorize("admin"), getAllLeads);
router.post("/leads", verifyToken, authorize("admin"), addLead);
router.get("/leads/:id", verifyToken, getLeadById);
router.put("/leads/:id", verifyToken, authorize("admin"), updateLead);
router.delete("/leads/:id", verifyToken, authorize("admin"), deleteLead);

module.exports = router;

