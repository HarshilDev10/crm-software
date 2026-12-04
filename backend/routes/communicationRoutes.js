const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  sendSms,
  getMySmsHistory,
  getAdminSmsHistory,
  logCall,
  updateCallStatus,
  getMyCallHistory,
  getAdminCallHistory,
} = require("../controllers/communicationController");

const router = express.Router();

// SMS routes
router.post("/sms/send", verifyToken, sendSms);
router.get("/sms/history", verifyToken, getMySmsHistory);
router.get("/admin/sms/history", verifyToken, authorize("admin"), getAdminSmsHistory);

// Call routes
router.post("/calls/log", verifyToken, logCall);
router.put("/calls/:id/status", verifyToken, updateCallStatus);
router.get("/calls/history", verifyToken, getMyCallHistory);
router.get("/admin/calls/history", verifyToken, authorize("admin"), getAdminCallHistory);

module.exports = router;

