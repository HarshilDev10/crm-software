const db = require("../config/db");
const { normalizePriority } = require("../utils/calendarHelper");

// Employee: fetch all calendar events belonging to the logged-in user
async function getUserCalendarEvents(req, res) {
  try {
    const sql = `
      SELECT id, title, event_type, priority, start_datetime, end_datetime, reference_id, reference_type
      FROM calendar_events
      WHERE user_id = ?
      ORDER BY COALESCE(start_datetime, end_datetime) ASC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error("User Calendar Fetch Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch calendar events" });
  }
}

// Admin: fetch team calendar events (showing admin's own meetings plus all team tasks/projects/followups)
async function getAdminCalendarEvents(req, res) {
  try {
    const { user_id, start, end } = req.query;
    const adminId = req.user.id;

    let sql = `
      SELECT ce.*, u.name AS user_name
      FROM calendar_events ce
      JOIN users u ON ce.user_id = u.id
      WHERE (ce.event_type != 'meeting' OR ce.user_id = ?)
    `;
    const params = [adminId];

    if (user_id) {
      sql += " AND ce.user_id = ?";
      params.push(user_id);
    }

    if (start && end) {
      sql += " AND ce.start_datetime BETWEEN ? AND ?";
      params.push(start, end);
    }

    sql += " ORDER BY ce.start_datetime ASC";

    const [rows] = await db.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Admin Calendar Fetch Error:", error.message);
    return res.status(500).json({ error: "Error fetching admin calendar" });
  }
}

// Fetch calendar events within a date range for the logged-in user
async function getCalendarEventsByRange(req, res) {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: "Start and end dates are required" });
    }

    const sql = `
      SELECT *
      FROM calendar_events
      WHERE user_id = ? AND start_datetime BETWEEN ? AND ?
      ORDER BY start_datetime ASC
    `;
    const [rows] = await db.query(sql, [req.user.id, start, end]);
    return res.json(rows);
  } catch (error) {
    console.error("Calendar Range Fetch Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch calendar events" });
  }
}

// Create a manual calendar event for the logged-in user
async function createCalendarEvent(req, res) {
  try {
    const { title, start_datetime, end_datetime, event_type, priority } = req.body;
    if (!title || !start_datetime) {
      return res.status(400).json({ error: "Title and start date are required" });
    }

    const sql = `
      INSERT INTO calendar_events (title, start_datetime, end_datetime, event_type, priority, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      title,
      start_datetime,
      end_datetime || start_datetime,
      String(event_type || "reminder").toLowerCase(),
      normalizePriority(priority),
      req.user.id,
    ]);

    return res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    console.error("Create Calendar Event Error:", error.message);
    return res.status(500).json({ error: "Failed to add event" });
  }
}

// Update a calendar event owned by the logged-in user (fixes undefined id bug)
async function updateCalendarEvent(req, res) {
  try {
    const { id } = req.params;
    const { title, start_datetime, end_datetime, event_type, priority } = req.body;

    const sql = `
      UPDATE calendar_events
      SET title = ?, start_datetime = ?, end_datetime = ?, event_type = ?, priority = ?
      WHERE id = ? AND user_id = ?
    `;

    const [result] = await db.query(sql, [
      title,
      start_datetime,
      end_datetime || start_datetime,
      String(event_type || "reminder").toLowerCase(),
      normalizePriority(priority),
      id,
      req.user.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Update Calendar Event Error:", error.message);
    return res.status(500).json({ error: "Failed to update event" });
  }
}

// Delete a calendar event owned by the logged-in user (fixes undefined id bug)
async function deleteCalendarEvent(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query(
      "DELETE FROM calendar_events WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Delete Calendar Event Error:", error.message);
    return res.status(500).json({ error: "Failed to delete event" });
  }
}

module.exports = {
  getUserCalendarEvents,
  getAdminCalendarEvents,
  getCalendarEventsByRange,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
};

