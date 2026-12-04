const db = require("../config/db");

// Save a notification in MySQL and emit it only to the target user's Socket.io room
async function createNotification(io, { user_id, title, message, reference_type, reference_id }) {
  if (!user_id) return null;

  try {
    const sql = `
      INSERT INTO notifications (user_id, title, message, status, reference_type, reference_id)
      VALUES (?, ?, ?, 'UNREAD', ?, ?)
    `;

    const [result] = await db.query(sql, [
      user_id,
      title,
      message,
      reference_type || null,
      reference_id || null,
    ]);

    const notificationPayload = {
      id: result.insertId,
      user_id,
      title,
      message,
      reference_type,
      reference_id,
      status: "UNREAD",
      created_at: new Date(),
    };

    if (io) {
      // Send directly to the specific user's room so other users do not receive private alerts
      io.to(`user_${user_id}`).emit("notification:new", notificationPayload);
    }

    return result.insertId;
  } catch (error) {
    console.error("Notification Error:", error.message);
    return null;
  }
}

module.exports = {
  createNotification,
};

