const db = require("../config/db");
const { syncCalendarEvent } = require("../utils/calendarHelper");
const { createNotification } = require("../utils/notificationHelper");

const ALLOWED_MEETING_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED", "CLOSED"];

// Admin: schedule a new meeting, add participants, sync calendar events, and notify participants
async function createMeeting(req, res) {
  try {
    const { title, agenda, meeting_date, meet_link, participants, meeting_type } = req.body;
    const createdBy = req.user.id;

    if (!title || !meeting_date) {
      return res.status(400).json({ error: "Title and meeting date are required" });
    }

    const [result] = await db.query(
      `INSERT INTO meetings (title, agenda, meeting_date, meeting_type, created_by, meet_link)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title,
        agenda || null,
        meeting_date,
        meeting_type === "INTERNAL" ? "INTERNAL" : "CLIENT",
        createdBy,
        meet_link || null,
      ]
    );

    const meetingId = result.insertId;
    const participantIds = Array.isArray(participants) ? participants : [];

    if (participantIds.length > 0) {
      const values = participantIds.map((userId) => [meetingId, userId]);
      await db.query("INSERT INTO meeting_participants (meeting_id, user_id) VALUES ?", [values]);
    }

    // Sync meeting onto creator's and each participant's calendar
    const calendarUsers = [createdBy, ...participantIds.filter((id) => id !== createdBy)];
    for (const userId of calendarUsers) {
      try {
        await syncCalendarEvent({
          title: `Meeting: ${title}`,
          start_datetime: meeting_date,
          end_datetime: meeting_date,
          event_type: "meeting",
          user_id: userId,
          reference_id: meetingId,
          reference_type: "meetings",
        });
      } catch (calErr) {
        console.error("Meeting calendar sync warning:", calErr.message);
      }
    }

    for (const userId of participantIds) {
      await createNotification(req.io, {
        user_id: userId,
        title: "New Meeting Scheduled",
        message: `Meeting "${title}" scheduled on ${meeting_date}`,
        reference_type: "MEETING",
        reference_id: meetingId,
      });
    }

    req.io.emit("meeting:created", {
      type: "created",
      data: { id: meetingId, title, agenda, meeting_date, meet_link, participants: participantIds, created_by: createdBy },
      userId: createdBy,
      timestamp: new Date().toISOString(),
    });

    return res.status(201).json({ success: true, meetingId });
  } catch (error) {
    console.error("Create Meeting Error:", error.message);
    return res.status(500).json({ error: "Failed to create meeting" });
  }
}

// Admin: list all scheduled meetings
async function getAdminMeetings(req, res) {
  try {
    const sql = `
      SELECT m.*, u.name AS created_by_name
      FROM meetings m
      LEFT JOIN users u ON u.id = m.created_by
      ORDER BY m.meeting_date DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Get Meetings Error:", error.message);
    return res.status(500).json({ error: "Fetch failed" });
  }
}

// Employee: list only meetings where the logged-in user is a participant
async function getUserMeetings(req, res) {
  try {
    const sql = `
      SELECT
        m.id,
        m.title,
        m.agenda,
        m.meeting_date,
        m.meet_link,
        m.status,
        m.created_at
      FROM meetings m
      INNER JOIN meeting_participants mp ON m.id = mp.meeting_id
      WHERE mp.user_id = ?
      ORDER BY m.meeting_date ASC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error("Get User Meetings Error:", error.message);
    return res.status(500).json({ error: "Failed to load meetings" });
  }
}

// Admin: delete a meeting, its participants, and linked calendar events
async function deleteMeeting(req, res) {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM calendar_events WHERE reference_type = 'meetings' AND reference_id = ?",
      [id]
    );
    await db.query("DELETE FROM meeting_participants WHERE meeting_id = ?", [id]);
    const [result] = await db.query("DELETE FROM meetings WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    req.io.emit("meeting:deleted", {
      type: "deleted",
      id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: "Meeting deleted successfully" });
  } catch (error) {
    console.error("Delete Meeting Error:", error.message);
    return res.status(500).json({ error: "Failed to delete meeting" });
  }
}

// Update meeting status (admins or participants) and notify all participants
async function updateMeetingStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ALLOWED_MEETING_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    if (req.user.role !== "admin") {
      const [participantCheck] = await db.query(
        "SELECT id FROM meeting_participants WHERE meeting_id = ? AND user_id = ?",
        [id, req.user.id]
      );
      if (participantCheck.length === 0) {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    const [result] = await db.query("UPDATE meetings SET status = ? WHERE id = ?", [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Meeting not found" });
    }

    const [participants] = await db.query(
      "SELECT user_id FROM meeting_participants WHERE meeting_id = ?",
      [id]
    );

    for (const participant of participants) {
      await createNotification(req.io, {
        user_id: participant.user_id,
        title: "Meeting Status Updated",
        message: `The meeting (ID: ${id}) has been marked as ${status}.`,
        reference_type: "MEETING",
        reference_id: id,
      });
    }

    req.io.emit("meeting:updated", {
      type: "updated",
      data: { id, status },
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: `Meeting marked as ${status}` });
  } catch (error) {
    console.error("Meeting Status Update Error:", error.message);
    return res.status(500).json({ error: "Status update failed" });
  }
}

module.exports = {
  createMeeting,
  getAdminMeetings,
  getUserMeetings,
  deleteMeeting,
  updateMeetingStatus,
};

