const db = require("../config/db");

const VALID_EVENT_TYPES = ["meeting", "task", "followup", "reminder", "project"];
const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_REFERENCE_TYPES = ["tasks", "meetings", "followups", "manual", "projects"];

// Normalize priority to match calendar_events.priority ENUM safely
function normalizePriority(priority) {
  if (!priority) return "medium";
  const lower = String(priority).toLowerCase();
  if (lower === "urgent") return "high";
  return VALID_PRIORITIES.includes(lower) ? lower : "medium";
}

// Create a matching entry in calendar_events whenever a task, project, meeting, or follow-up is scheduled
async function syncCalendarEvent(data) {
  const eventType = String(data.event_type || "").toLowerCase();
  if (!VALID_EVENT_TYPES.includes(eventType)) {
    throw new Error(`Invalid event_type: ${eventType}`);
  }

  const referenceType = VALID_REFERENCE_TYPES.includes(data.reference_type)
    ? data.reference_type
    : "manual";

  const sql = `
    INSERT INTO calendar_events
    (title, start_datetime, end_datetime, event_type, priority, user_id, reference_id, reference_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    data.title,
    data.start_datetime,
    data.end_datetime || data.start_datetime,
    eventType,
    normalizePriority(data.priority),
    data.user_id,
    data.reference_id || null,
    referenceType,
  ]);

  return result.insertId;
}

module.exports = {
  syncCalendarEvent,
  normalizePriority,
};

