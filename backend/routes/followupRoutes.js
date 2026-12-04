const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  createFollowup,
  getAdminFollowups,
  getUserFollowups,
  requestFollowup,
} = require("../controllers/followupController");

const router = express.Router();

router.post("/leads/followups", verifyToken, createFollowup);
router.get("/user/followups", verifyToken, getUserFollowups);
router.get("/admin/followups", verifyToken, authorize("admin"), getAdminFollowups);
router.post("/admin/followups/request", verifyToken, authorize("admin"), requestFollowup);

module.exports = router;

