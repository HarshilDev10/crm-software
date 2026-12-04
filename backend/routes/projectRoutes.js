const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getAdminProjects,
  getUserProjects,
  addProject,
  assignProject,
  editProject,
  deleteProject,
  startProjectSession,
  closeProjectSession,
  completeProject,
  reopenProject,
  getProjectReports,
  downloadReportAttachments,
  downloadAllProjectFiles,
  downloadSingleProjectFile,
} = require("../controllers/projectController");

const router = express.Router();

// Admin project CRUD
router.get("/admin/projects", verifyToken, authorize("admin"), getAdminProjects);
router.post("/admin/projects/add", verifyToken, authorize("admin"), upload.array("attachments", 5), addProject);
router.put("/admin/projects/assign", verifyToken, authorize("admin"), assignProject);
router.put("/admin/projects/edit/:id", verifyToken, authorize("admin"), upload.array("attachments", 5), editProject);
router.delete("/admin/projects/:id", verifyToken, authorize("admin"), deleteProject);

// Employee project workflows
router.get("/user/projects", verifyToken, getUserProjects);
router.post("/user/projects/start", verifyToken, startProjectSession);
router.post("/user/projects/close", verifyToken, upload.array("attachments", 5), closeProjectSession);
router.put("/user/projects/complete/:id", verifyToken, upload.array("attachments", 5), completeProject);
router.put("/user/projects/reopen/:id", verifyToken, reopenProject);

// Project reports & attachment downloads
router.get("/project-reports", verifyToken, authorize("admin"), getProjectReports);
router.get("/admin/reports/attachments/:reportId", verifyToken, authorize("admin"), downloadReportAttachments);
router.get("/admin/reports/download/:reportId", verifyToken, authorize("admin"), downloadReportAttachments);
router.get("/admin/projects/download-all/:projectId", verifyToken, authorize("admin"), downloadAllProjectFiles);
router.get("/user/projects/download-all/:projectId", verifyToken, downloadAllProjectFiles);
router.get("/admin/projects/download", verifyToken, downloadSingleProjectFile);

module.exports = router;

