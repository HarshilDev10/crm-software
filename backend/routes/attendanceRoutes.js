const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getAttendanceStatus,
  getMyAttendanceLogs,
  getMyAttendanceSummary,
  checkIn,
  checkOut,
  getAdminAttendance,
  getMyLeaveRequests,
  submitLeaveRequest,
  getAdminLeaveRequests,
  updateLeaveStatus,
  getOfficeLocation,
  updateOfficeLocation,
} = require("../controllers/attendanceController");

const router = express.Router();

// Employee attendance & leave routes
router.get("/attendance/status", verifyToken, getAttendanceStatus);
router.get("/attendance/my-logs", verifyToken, getMyAttendanceLogs);
router.get("/attendance/my-summary", verifyToken, getMyAttendanceSummary);
router.post("/attendance/check-in", verifyToken, checkIn);
router.post("/attendance/check-out", verifyToken, checkOut);
router.get("/leave-requests/my", verifyToken, getMyLeaveRequests);
router.post("/leave-requests", verifyToken, submitLeaveRequest);

// Admin attendance & leave approval routes
router.get("/admin/attendance", verifyToken, authorize("admin"), getAdminAttendance);
router.get("/admin/attendance/office-location", verifyToken, authorize("admin"), getOfficeLocation);
router.put("/admin/attendance/office-location", verifyToken, authorize("admin"), updateOfficeLocation);
router.get("/admin/leave-requests", verifyToken, authorize("admin"), getAdminLeaveRequests);
router.put("/admin/leave-requests/:id", verifyToken, authorize("admin"), updateLeaveStatus);

module.exports = router;

