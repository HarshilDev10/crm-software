const path = require("path");
const db = require("../config/db");
const { uploadMultipleToCloudinary, parseJsonArray } = require("../utils/cloudinaryUpload");
const { syncCalendarEvent, normalizePriority } = require("../utils/calendarHelper");
const { createNotification } = require("../utils/notificationHelper");
const { resolveLocalUploadPath, sendFilesAsZip } = require("../utils/archiveHelper");

const ALLOWED_TASK_STATUSES = ["TO_DO", "PENDING", "IN_PROGRESS", "COMPLETED"];

// Helper to fetch tasks by status for the admin Kanban / task tabs
async function getTasksByStatus(status, res) {
  try {
    const sql = `
      SELECT t.*, u.name AS assigned_user_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.status = ?
      ORDER BY t.due_date ASC
    `;
    const [rows] = await db.query(sql, [status]);
    return res.json(rows);
  } catch (error) {
    console.error(`Error fetching ${status} tasks:`, error.message);
    return res.status(500).json({ error: "Error fetching tasks!" });
  }
}

const getTodoTasks = (req, res) => getTasksByStatus("TO_DO", res);
const getInProgressTasks = (req, res) => getTasksByStatus("IN_PROGRESS", res);
const getCompletedTasks = (req, res) => getTasksByStatus("COMPLETED", res);

// Employee: fetch tasks assigned to the logged-in user
async function getUserTasks(req, res) {
  try {
    const sql = `
      SELECT *
      FROM tasks
      WHERE assigned_to = ?
      ORDER BY due_date ASC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error("Get User Tasks Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch tasks" });
  }
}

// Get a single task by ID (admins can view any task; employees only their own)
async function getTaskById(req, res) {
  try {
    const taskId = req.params.taskId || req.params.id;
    const [rows] = await db.query("SELECT * FROM tasks WHERE id = ?", [taskId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = rows[0];
    if (req.user.role !== "admin" && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    return res.json(task);
  } catch (error) {
    console.error("Get Task Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch task" });
  }
}

// Admin: create a new task, upload attachments to Cloudinary, sync calendar, and notify assignee
async function addTask(req, res) {
  try {
    const {
      title,
      description,
      status = "TO_DO",
      priority = "MEDIUM",
      due_date,
      assigned_to,
    } = req.body;

    if (!title || !due_date) {
      return res.status(400).json({ error: "Title and due date required" });
    }

    const folder = `uploads/tasks/${String(title).replace(/[^a-zA-Z0-9]/g, "_")}`;
    const attachments = await uploadMultipleToCloudinary(req.files, folder);
    const assignedUserId = assigned_to || null;

    const sql = `
      INSERT INTO tasks (title, description, status, priority, due_date, assigned_to, attachments)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      title,
      description || null,
      status,
      priority,
      due_date,
      assignedUserId,
      JSON.stringify(attachments),
    ]);

    const taskId = result.insertId;

    try {
      await syncCalendarEvent({
        title: `Task: ${title}`,
        start_datetime: due_date,
        end_datetime: due_date,
        event_type: "task",
        priority,
        user_id: assignedUserId || req.user.id,
        reference_id: taskId,
        reference_type: "tasks",
      });
    } catch (calErr) {
      console.error("Task calendar sync warning:", calErr.message);
    }

    req.io.emit("task:created", {
      type: "created",
      data: { id: taskId, title, description, status, priority, due_date, assigned_to: assignedUserId, attachments },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    if (assignedUserId) {
      await createNotification(req.io, {
        user_id: assignedUserId,
        title: "New Task Assigned",
        message: `Task: "${title}" has been assigned to you.`,
        reference_type: "TASK",
        reference_id: taskId,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Task added successfully",
      taskId,
      attachments,
    });
  } catch (error) {
    console.error("Add Task Error:", error.message);
    return res.status(500).json({ error: "Failed to create task" });
  }
}

// Admin: edit task details and attachments
async function editTask(req, res) {
  try {
    const { id } = req.params;
    const { title, description, status, priority, due_date, assigned_to } = req.body;

    const folder = `uploads/tasks/${String(title || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
    const newAttachments = await uploadMultipleToCloudinary(req.files, folder);
    const existingAttachments = parseJsonArray(req.body.existingAttachments);
    const mergedAttachments = [...existingAttachments, ...newAttachments];
    const assignedUserId = assigned_to || null;

    const sql = `
      UPDATE tasks
      SET title = ?, description = ?, status = ?, priority = ?, due_date = ?,
          assigned_to = ?, attachments = ?, updated_at = NOW()
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [
      title,
      description || null,
      status,
      priority,
      due_date,
      assignedUserId,
      JSON.stringify(mergedAttachments),
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    await db.query(
      `UPDATE calendar_events
       SET title = ?, start_datetime = ?, end_datetime = ?, priority = ?, user_id = ?
       WHERE reference_type = 'tasks' AND reference_id = ?`,
      [
        `Task: ${title}`,
        due_date,
        due_date,
        normalizePriority(priority),
        assignedUserId || req.user.id,
        id,
      ]
    );

    req.io.emit("task:updated", {
      type: "updated",
      data: { id, title, description, status, priority, due_date, assigned_to: assignedUserId, attachments: mergedAttachments },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    if (assignedUserId) {
      await createNotification(req.io, {
        user_id: assignedUserId,
        title: "Task Updated",
        message: `Task: "${title}" has been updated or reassigned to you.`,
        reference_type: "TASK",
        reference_id: id,
      });
    }

    return res.json({ success: true, message: "Task updated successfully!" });
  } catch (error) {
    console.error("Edit Task Error:", error.message);
    return res.status(500).json({ error: "Failed to update task" });
  }
}

// Employee or Admin: update task status and upload proof/completion files to Cloudinary
async function updateTaskStatus(req, res) {
  try {
    const { taskId } = req.params;
    const { status, description } = req.body;

    if (!ALLOWED_TASK_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Update description is required" });
    }

    const [taskRows] = await db.query("SELECT id, title, assigned_to FROM tasks WHERE id = ?", [
      taskId,
    ]);
    if (taskRows.length === 0) {
      return res.status(404).json({ error: "Task not found!" });
    }

    const task = taskRows[0];
    if (req.user.role !== "admin" && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const existingFilesList = parseJsonArray(req.body.existingAttachments);
    if (
      status === "COMPLETED" &&
      (!req.files || req.files.length === 0) &&
      existingFilesList.length === 0
    ) {
      return res.status(400).json({ error: "At least one file is required for completion" });
    }

    const folder = `uploads/tasks/${String(task.title || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
    const newUploadedUrls = await uploadMultipleToCloudinary(req.files, folder);
    const updatedAttachments = [...existingFilesList, ...newUploadedUrls];

    await db.query(
      `UPDATE tasks
       SET status = ?, attachments = ?, completion_description = ?, updated_at = NOW()
       WHERE id = ?`,
      [status, JSON.stringify(updatedAttachments), description.trim(), taskId]
    );

    req.io.emit("tasks-changed");
    req.io.emit("task:updated", {
      type: "updated",
      data: { id: taskId, status, attachments: updatedAttachments },
      userId: task.assigned_to,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: "Task status and files updated" });
  } catch (error) {
    console.error("Update Task Status Error:", error.message);
    return res.status(500).json({ error: "Failed to process update" });
  }
}

// Admin: delete task and its linked calendar event
async function deleteTask(req, res) {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM calendar_events WHERE reference_type = 'tasks' AND reference_id = ?",
      [id]
    );

    const [result] = await db.query("DELETE FROM tasks WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: "Task not found" });
    }

    req.io.emit("task:deleted", {
      type: "deleted",
      id,
      timestamp: new Date().toISOString(),
    });

    return res.json({
      success: true,
      message: "Task and related calendar events deleted successfully",
    });
  } catch (error) {
    console.error("Delete Task Error:", error.message);
    return res.status(500).json({ success: false, error: "Failed to delete task" });
  }
}

// Download all task attachments as a single ZIP
async function downloadAllTaskFiles(req, res) {
  try {
    const { taskId } = req.params;
    const [rows] = await db.query("SELECT * FROM tasks WHERE id = ?", [taskId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = rows[0];
    if (req.user.role !== "admin" && task.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const files = parseJsonArray(task.attachments);
    if (files.length === 0) {
      return res.status(400).json({ error: "No files to download" });
    }

    const safeTitle = (task.title || "task").replace(/[^a-z0-9]/gi, "_").toLowerCase();
    await sendFilesAsZip(res, `${safeTitle}.zip`, files);
  } catch (error) {
    console.error("Download All Task Files Error:", error.message);
    if (!res.headersSent) {
      return res.status(500).json({ error: "Failed to create zip" });
    }
  }
}

// Download a single legacy local task file or redirect to remote URL
function downloadSingleTaskFile(req, res) {
  const { filename } = req.params;

  if (filename.startsWith("http")) {
    return res.redirect(filename);
  }

  const foundPath = resolveLocalUploadPath(filename);
  if (foundPath) {
    return res.download(foundPath);
  }

  return res.status(404).json({ error: "File not found" });
}

module.exports = {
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
};

