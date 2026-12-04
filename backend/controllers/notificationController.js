const db = require("../config/db");
const { createNotification } = require("../utils/notificationHelper");

// Admin: manually create a notification for a specific user
async function sendNotification(req, res) {
  try {
    const { user_id, title, message, reference_type, reference_id } = req.body;
    if (!user_id || !title || !message || !reference_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const notificationId = await createNotification(req.io, {
      user_id,
      title,
      message,
      reference_type,
      reference_id,
    });

    return res.status(201).json({ success: true, notification_id: notificationId });
  } catch (error) {
    console.error("Send Notification Error:", error.message);
    return res.status(500).json({ error: "Notification insert failed" });
  }
}

// Admin: send a feedback notification to the employee assigned to a project report
async function sendProjectReportNotification(req, res) {
  try {
    const { report_id, title, message } = req.body;
    if (!report_id || !title || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [rows] = await db.query(
      `SELECT p.assigned_to
       FROM project_reports pr
       JOIN projects p ON pr.project_id = p.project_id
       WHERE pr.report_id = ?`,
      [report_id]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: "Invalid report_id or project not found" });
    }

    await createNotification(req.io, {
      user_id: rows[0].assigned_to,
      title,
      message,
      reference_type: "PROJECT_REPORT",
      reference_id: report_id,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Project Report Notification Error:", error.message);
    return res.status(500).json({ error: "Failed to send notification" });
  }
}

// Fetch all notifications for the currently logged-in user
async function getMyNotifications(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get Notifications Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

// Fetch notifications for a specific user (restricted to admin or the user themselves)
async function getUserNotifications(req, res) {
  try {
    const targetId = parseInt(req.params.id, 10);
    if (req.user.role !== "admin" && req.user.id !== targetId) {
      return res.status(403).json({ error: "Access denied" });
    }

    const [rows] = await db.query(
      "SELECT id, user_id, title, message, reference_id, status, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [targetId]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get User Notifications Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

// Count unread notifications for the logged-in user
async function getUnreadCount(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND status = 'UNREAD'",
      [req.user.id]
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    console.error("Unread Count Error:", error.message);
    return res.status(500).json({ error: "Error getting message count!" });
  }
}

// Mark all notifications as READ for the logged-in user
async function markAllRead(req, res) {
  try {
    await db.query("UPDATE notifications SET status = 'READ' WHERE user_id = ?", [req.user.id]);
    return res.json({ success: true });
  } catch (error) {
    console.error("Mark All Read Error:", error.message);
    return res.status(500).json({ error: "Failed to mark notifications as read" });
  }
}

// Delete all notifications for the logged-in user
async function clearNotifications(req, res) {
  try {
    await db.query("DELETE FROM notifications WHERE user_id = ?", [req.user.id]);
    return res.json({ success: true });
  } catch (error) {
    console.error("Clear Notifications Error:", error.message);
    return res.status(500).json({ error: "Failed to clear notifications" });
  }
}

module.exports = {
  sendNotification,
  sendProjectReportNotification,
  getMyNotifications,
  getUserNotifications,
  getUnreadCount,
  markAllRead,
  clearNotifications,
};

