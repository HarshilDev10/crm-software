const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  createMeeting,
  getAdminMeetings,
  getUserMeetings,
  deleteMeeting,
  updateMeetingStatus,
} = require("../controllers/meetingController");

const router = express.Router();

router.post("/meetings", verifyToken, authorize("admin"), createMeeting);
router.get("/meetings", verifyToken, authorize("admin"), getAdminMeetings);
router.delete("/meetings/:id", verifyToken, authorize("admin"), deleteMeeting);
router.get("/user/meetings", verifyToken, getUserMeetings);
router.put("/meetings/status/:id", verifyToken, updateMeetingStatus);

module.exports = router;

