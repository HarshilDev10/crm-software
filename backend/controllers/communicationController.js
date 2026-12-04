const twilio = require("twilio");
const db = require("../config/db");

// Initialize Twilio client only when credentials exist so local startup never crashes without them
function getTwilioClient() {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    return null;
  }
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Send an SMS via Twilio and record the result in sms_logs
async function sendSms(req, res) {
  let { phone, message, lead_name } = req.body;

  if (!phone || !message) {
    return res.status(400).json({ error: "phone and message required" });
  }

  phone = String(phone).trim();
  const formattedPhone = phone.startsWith("+") ? phone : `+${phone}`;

  try {
    const client = getTwilioClient();
    if (!client) {
      return res.status(500).json({ error: "Twilio credentials are not configured" });
    }

    const sms = await client.messages.create({
      to: formattedPhone,
      from: process.env.TWILIO_NUMBER,
      body: message,
    });

    await db.query(
      `INSERT INTO sms_logs (user_id, phone, message, twilio_sid, status, lead_name)
       VALUES (?, ?, ?, ?, 'sent', ?)`,
      [req.user.id, formattedPhone, message, sms.sid, lead_name || null]
    );

    return res.json({ success: true, sid: sms.sid });
  } catch (error) {
    console.error("SMS Send Error:", error.message);

    try {
      await db.query(
        `INSERT INTO sms_logs (user_id, phone, message, twilio_sid, status, lead_name)
         VALUES (?, ?, ?, 'Wrong Contact Format', 'failed', ?)`,
        [req.user.id, formattedPhone, message, lead_name || null]
      );
    } catch (logErr) {
      console.error("SMS Fail Log Error:", logErr.message);
    }

    return res.status(500).json({ error: error.message });
  }
}

// Employee: view own SMS logs
async function getMySmsHistory(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM sms_logs WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get My SMS History Error:", error.message);
    return res.status(500).json({ error: "Error fetching sms data!" });
  }
}

// Admin: view SMS logs across all users
async function getAdminSmsHistory(req, res) {
  try {
    const sql = `
      SELECT s.*, u.name AS user_name
      FROM sms_logs s
      LEFT JOIN users u ON s.user_id = u.id
      ORDER BY s.created_at DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Admin SMS History Error:", error.message);
    return res.status(500).json({ error: "Error fetching SMS history" });
  }
}

// Log a new outgoing call before launching the dialer
async function logCall(req, res) {
  try {
    const { lead_id, contact_name, phone } = req.body;
    if (!phone) {
      return res.status(400).json({ error: "Phone is required" });
    }

    const [result] = await db.query(
      "INSERT INTO call_history (user_id, lead_id, contact_name, phone) VALUES (?, ?, ?, ?)",
      [req.user.id, lead_id || null, contact_name || null, phone]
    );

    return res.status(201).json({ success: true, call_id: result.insertId });
  } catch (error) {
    console.error("Log Call Error:", error.message);
    return res.status(500).json({ error: "Failed to log call" });
  }
}

// Update call disposition and notes (fixes undefined id bug)
async function updateCallStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const [rows] = await db.query("SELECT user_id FROM call_history WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Call not found" });
    }

    if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    await db.query("UPDATE call_history SET status = ?, notes = ? WHERE id = ?", [
      status,
      notes || null,
      id,
    ]);

    return res.json({ success: true });
  } catch (error) {
    console.error("Update Call Status Error:", error.message);
    return res.status(500).json({ error: "DB update failed" });
  }
}

// Employee: view own call history
async function getMyCallHistory(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM call_history WHERE user_id = ? ORDER BY call_time DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get My Call History Error:", error.message);
    return res.status(500).json({ error: "Error fetching data!" });
  }
}

// Admin: view call history across all users
async function getAdminCallHistory(req, res) {
  try {
    const sql = `
      SELECT c.*, u.name AS user_name
      FROM call_history c
      LEFT JOIN users u ON c.user_id = u.id
      ORDER BY c.call_time DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Admin Call History Error:", error.message);
    return res.status(500).json({ error: "Error fetching call history" });
  }
}

module.exports = {
  sendSms,
  getMySmsHistory,
  getAdminSmsHistory,
  logCall,
  updateCallStatus,
  getMyCallHistory,
  getAdminCallHistory,
};

