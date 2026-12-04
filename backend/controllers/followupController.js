const db = require("../config/db");
const { syncCalendarEvent } = require("../utils/calendarHelper");
const { createNotification } = require("../utils/notificationHelper");

// Log a new customer follow-up and optionally schedule the next follow-up on the calendar
async function createFollowup(req, res) {
  try {
    const {
      lead_id,
      lead_name,
      company,
      followup_type,
      assigned_to,
      followup_date,
      next_followup_date,
      notes,
      lead_status,
    } = req.body;

    if (!lead_id) {
      return res.status(400).json({ error: "lead_id is required" });
    }

    const assignedUserId = assigned_to || req.user.id;
    const cleanValues = [
      lead_id,
      lead_name || null,
      company || null,
      followup_type || null,
      assignedUserId,
      followup_date || null,
      next_followup_date || null,
      notes || null,
      lead_status || "NEW",
    ].map((val) => (val === "" ? null : val));

    const sql = `
      INSERT INTO followups
      (lead_id, lead_name, company, followup_type, assigned_to, followup_date, next_followup_date, notes, lead_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await db.query(sql, cleanValues);

    // Keep the parent lead's status synchronized when updated during a follow-up
    if (lead_status) {
      await db.query("UPDATE leads SET lead_status = ? WHERE id = ?", [lead_status, lead_id]);
    }

    // Sync next follow-up date into calendar_events using valid ENUM reference_type = 'followups'
    if (next_followup_date) {
      try {
        await syncCalendarEvent({
          title: `Follow-up: ${lead_name || "Lead"}`,
          start_datetime: next_followup_date,
          end_datetime: next_followup_date,
          event_type: "followup",
          user_id: assignedUserId,
          reference_id: lead_id,
          reference_type: "followups",
        });
      } catch (calErr) {
        console.error("Followup calendar sync warning:", calErr.message);
      }
    }

    req.io.emit("followup:created", {
      type: "created",
      data: { lead_id, lead_name, company, followup_type, assigned_to: assignedUserId, followup_date, next_followup_date, notes, lead_status },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    if (lead_status) {
      req.io.emit("lead:updated", {
        type: "updated",
        data: { id: lead_id, lead_status },
        userId: assignedUserId,
        timestamp: new Date().toISOString(),
      });
    }

    return res.status(201).json({ success: true });
  } catch (error) {
    console.error("Followup Error:", error.message);
    return res.status(500).json({ error: "Database error saving follow-up" });
  }
}

// Admin: view all follow-ups across employees
async function getAdminFollowups(req, res) {
  try {
    const sql = `
      SELECT followups.*, users.name AS assigned_user_name
      FROM followups
      LEFT JOIN users ON followups.assigned_to = users.id
      ORDER BY followups.created_at DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Get Admin Followups Error:", error.message);
    return res.status(500).json({ error: "Error fetching data!" });
  }
}

// Employee: view follow-ups assigned to the logged-in user
async function getUserFollowups(req, res) {
  try {
    const sql = `
      SELECT *
      FROM followups
      WHERE assigned_to = ?
      ORDER BY followup_date ASC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error("Get User Followups Error:", error.message);
    return res.status(500).json({ error: "Error fetching followups" });
  }
}

// Admin: send a follow-up reminder request to an assigned employee
async function requestFollowup(req, res) {
  try {
    const { followup_id, assigned_to } = req.body;
    const requesterId = req.user.id;

    if (!followup_id || !assigned_to) {
      return res.status(400).json({ error: "followup_id and assigned_to are required" });
    }

    const [followupRows] = await db.query(
      `SELECT f.lead_id, l.name AS lead_name
       FROM followups f
       JOIN leads l ON l.id = f.lead_id
       WHERE f.id = ?`,
      [followup_id]
    );

    if (followupRows.length === 0) {
      return res.status(404).json({ error: "Followup not found" });
    }

    const [userRows] = await db.query("SELECT name FROM users WHERE id = ?", [requesterId]);
    if (userRows.length === 0) {
      return res.status(404).json({ error: "Requester user not found" });
    }

    const { lead_id, lead_name } = followupRows[0];
    const requesterName = userRows[0].name;
    const message = `${requesterName} requested a follow-up on lead ${lead_name}`;

    await db.query(
      `INSERT INTO followup_requests (followup_id, lead_id, requested_by, assigned_to, message)
       VALUES (?, ?, ?, ?, ?)`,
      [followup_id, lead_id, requesterId, assigned_to, message]
    );

    await createNotification(req.io, {
      user_id: assigned_to,
      title: "Follow-up Request",
      message,
      reference_type: "FOLLOWUP",
      reference_id: followup_id,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Request Followup Error:", error.message);
    return res.status(500).json({ error: "Failed to request follow-up" });
  }
}

module.exports = {
  createFollowup,
  getAdminFollowups,
  getUserFollowups,
  requestFollowup,
};

