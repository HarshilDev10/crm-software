const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getUserCalendarEvents,
  getAdminCalendarEvents,
  getCalendarEventsByRange,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
} = require("../controllers/calendarController");

const router = express.Router();

router.get("/user/calendar/events", verifyToken, getUserCalendarEvents);
router.get("/admin/calendar/events", verifyToken, authorize("admin"), getAdminCalendarEvents);
router.get("/calendar/events", verifyToken, getCalendarEventsByRange);
router.post("/calendar/events", verifyToken, createCalendarEvent);
router.put("/calendar/events/:id", verifyToken, updateCalendarEvent);
router.delete("/calendar/events/:id", verifyToken, deleteCalendarEvent);

module.exports = router;

