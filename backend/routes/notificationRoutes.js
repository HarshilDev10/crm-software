const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  sendNotification,
  sendProjectReportNotification,
  getMyNotifications,
  getUserNotifications,
  getUnreadCount,
  markAllRead,
  clearNotifications,
} = require("../controllers/notificationController");

const router = express.Router();

router.post("/notifications", verifyToken, authorize("admin"), sendNotification);
router.post("/notifications/project-report", verifyToken, authorize("admin"), sendProjectReportNotification);
router.get("/notifications", verifyToken, getMyNotifications);
router.get("/notifications/user/:id", verifyToken, getUserNotifications);
router.get("/mails", verifyToken, getUnreadCount);
router.put("/notifications/read-all", verifyToken, markAllRead);
router.delete("/notifications/clear", verifyToken, clearNotifications);

module.exports = router;

