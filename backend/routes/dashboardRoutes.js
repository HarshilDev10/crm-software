const express = require("express");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getAdminDashboardSummary,
  getUserDashboardSummary,
  getMonthlyTaskStats,
  getLeadsToday,
  getLeadsTodayData,
  getConvertedLeads,
  getConvertedLeadsData,
  getLostLeads,
  getLostLeadsData,
  getPendingLeads,
  getTotalLeads,
  getMonthlyTotalLeads,
  getTotalDepartments,
  getTotalDesignations,
  getRecentLeads,
  getLeadsLastWeek,
  getConvertedLeadsLastWeek,
  getLostLeadsLastWeek,
  getTotalTasks,
  getTodoTasksCount,
  getCompletedTasksCount,
  getInProgressTasksCount,
  getOverdueTasksCount,
} = require("../controllers/dashboardController");

const router = express.Router();

// Consolidated dashboard endpoints
router.get("/dashboard/admin", verifyToken, authorize("admin"), getAdminDashboardSummary);
router.get("/dashboard/user", verifyToken, getUserDashboardSummary);

// Individual admin dashboard metric endpoints (kept for backward compatibility)
router.get("/monthly/stats", verifyToken, authorize("admin"), getMonthlyTaskStats);
router.get("/leads/today", verifyToken, authorize("admin"), getLeadsToday);
router.get("/leads/data/today", verifyToken, authorize("admin"), getLeadsTodayData);
router.get("/leads/converted", verifyToken, authorize("admin"), getConvertedLeads);
router.get("/leads/data/converted", verifyToken, authorize("admin"), getConvertedLeadsData);
router.get("/leads/lost", verifyToken, authorize("admin"), getLostLeads);
router.get("/leads/data/lost", verifyToken, authorize("admin"), getLostLeadsData);
router.get("/leads/pending", verifyToken, authorize("admin"), getPendingLeads);
router.get("/leads/total", verifyToken, authorize("admin"), getTotalLeads);
router.get("/leads/monthly/total", verifyToken, authorize("admin"), getMonthlyTotalLeads);
router.get("/departments/total", verifyToken, authorize("admin"), getTotalDepartments);
router.get("/designations/sumup/total", verifyToken, authorize("admin"), getTotalDesignations);
router.get("/leads/recent", verifyToken, authorize("admin"), getRecentLeads);
router.get("/leads/percentage", verifyToken, authorize("admin"), getLeadsLastWeek);
router.get("/leads/converted_percentage", verifyToken, authorize("admin"), getConvertedLeadsLastWeek);
router.get("/leads/lost_percentage", verifyToken, authorize("admin"), getLostLeadsLastWeek);

router.get("/tasks/total", verifyToken, authorize("admin"), getTotalTasks);
router.get("/tasks/todo", verifyToken, authorize("admin"), getTodoTasksCount);
router.get("/tasks/completed", verifyToken, authorize("admin"), getCompletedTasksCount);
router.get("/tasks/in_progress", verifyToken, authorize("admin"), getInProgressTasksCount);
router.get("/tasks/overdues", verifyToken, authorize("admin"), getOverdueTasksCount);

module.exports = router;

