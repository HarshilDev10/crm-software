const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken, authorize } = require("../middleware/authMiddleware");
const {
  getTodoTasks,
  getInProgressTasks,
  getCompletedTasks,
  getUserTasks,
  getTaskById,
  addTask,
  editTask,
  updateTaskStatus,
  deleteTask,
  downloadAllTaskFiles,
  downloadSingleTaskFile,
} = require("../controllers/taskController");

const router = express.Router();

// Static routes must come before /tasks/:id
router.get("/tasks", verifyToken, authorize("admin"), getTodoTasks);
router.get("/tasks/inProgress", verifyToken, authorize("admin"), getInProgressTasks);
router.get("/tasks/completedData", verifyToken, authorize("admin"), getCompletedTasks);
router.get("/user/tasks", verifyToken, getUserTasks);

router.post("/tasks/add", verifyToken, authorize("admin"), upload.array("attachments", 5), addTask);
router.put("/tasks/edit/:id", verifyToken, authorize("admin"), upload.array("attachments", 5), editTask);
router.delete("/tasks/delete/:id", verifyToken, authorize("admin"), deleteTask);

router.put("/tasks/status/:taskId", verifyToken, upload.array("attachments", 5), updateTaskStatus);
router.get("/tasks/view/:taskId", verifyToken, getTaskById);
router.get("/tasks/download-all/:taskId", verifyToken, downloadAllTaskFiles);
router.get("/tasks/download/:filename", verifyToken, downloadSingleTaskFile);
router.get("/tasks/:id", verifyToken, getTaskById);

module.exports = router;

