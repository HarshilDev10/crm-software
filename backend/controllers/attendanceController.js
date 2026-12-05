const db = require("../config/db");
const { getNowIST, getTodayIST, getMonthYearIST } = require("../utils/dateHelper");
const {
  OFFICE_LAT,
  OFFICE_LONG,
  ALLOWED_RADIUS_KM,
  calculateDistanceKm,
} = require("../utils/geoHelper");

// Ensure the optional office_settings table exists cleanly on both local and Railway MySQL
async function ensureOfficeSettingsTable() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS office_settings (
      id INT PRIMARY KEY,
      office_lat DECIMAL(10,8) NOT NULL,
      office_lng DECIMAL(11,8) NOT NULL,
      radius_km DECIMAL(6,3) NOT NULL DEFAULT 0.200,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

// Read the active office GPS coordinates from the database, falling back to geoHelper defaults
async function getActiveOfficeLocation() {
  try {
    await ensureOfficeSettingsTable();
    const [rows] = await db.query(
      "SELECT office_lat, office_lng, radius_km FROM office_settings WHERE id = 1"
    );
    if (rows.length > 0) {
      return {
        latitude: Number(rows[0].office_lat),
        longitude: Number(rows[0].office_lng),
        radiusKm: Number(rows[0].radius_km || ALLOWED_RADIUS_KM),
        source: "database",
      };
    }
  } catch (error) {
    console.warn("Office settings lookup fallback:", error.message);
  }

  return {
    latitude: OFFICE_LAT,
    longitude: OFFICE_LONG,
    radiusKm: ALLOWED_RADIUS_KM,
    source: "default",
  };
}

// Employee: get today's check-in/check-out status
async function getAttendanceStatus(req, res) {
  try {
    const today = getTodayIST();
    const [rows] = await db.query(
      `SELECT id, user_id, DATE_FORMAT(\`date\`, '%Y-%m-%d') AS \`date\`,
              check_in, check_out, status, notes, total_hours, lat, lng
       FROM attendance
       WHERE user_id = ? AND \`date\` = ?`,
      [req.user.id, today]
    );

    if (rows.length === 0) {
      return res.json({ check_in: null, check_out: null });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error("Get Attendance Status Error:", error.message);
    return res.status(500).json({ error: "Failed to load attendance status" });
  }
}

// Employee: get the last 30 days of attendance records
async function getMyAttendanceLogs(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT id, user_id, DATE_FORMAT(\`date\`, '%Y-%m-%d') AS \`date\`,
              check_in, check_out, status, notes, total_hours, lat, lng
       FROM attendance
       WHERE user_id = ?
       ORDER BY \`date\` DESC
       LIMIT 30`,
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get Attendance Logs Error:", error.message);
    return res.status(500).json({ error: "Failed to load attendance logs" });
  }
}

// Employee: get monthly counts of present, late, and half-day logs
async function getMyAttendanceSummary(req, res) {
  try {
    const { month, year } = getMonthYearIST();
    const sql = `
      SELECT
        COUNT(*) AS total_recorded_days,
        COALESCE(SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END), 0) AS present,
        COALESCE(SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END), 0) AS late,
        COALESCE(SUM(CASE WHEN status = 'HALF_DAY' THEN 1 ELSE 0 END), 0) AS half_day
      FROM attendance
      WHERE user_id = ? AND MONTH(\`date\`) = ? AND YEAR(\`date\`) = ?
    `;
    const [rows] = await db.query(sql, [req.user.id, month, year]);
    return res.json(
      rows[0] || { total_recorded_days: 0, present: 0, late: 0, half_day: 0 }
    );
  } catch (error) {
    console.error("Get Attendance Summary Error:", error.message);
    return res.status(500).json({ error: "Failed to load attendance summary" });
  }
}

// Employee: verify office GPS radius, determine status by IST arrival time, and record check-in
async function checkIn(req, res) {
  try {
    const userId = req.user.id;
    const { latitude, longitude, auto } = req.body;
    const today = getTodayIST();

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "Location access is required to check in" });
    }

    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      return res.status(400).json({ error: "Valid GPS coordinates are required" });
    }

    const officeLocation = await getActiveOfficeLocation();
    const distanceKm = calculateDistanceKm(
      latNum,
      lngNum,
      officeLocation.latitude,
      officeLocation.longitude
    );

    if (distanceKm > officeLocation.radiusKm) {
      const distanceMeters = Math.round(distanceKm * 1000);
      const allowedMeters = Math.round(officeLocation.radiusKm * 1000);
      return res.status(403).json({
        error: `You are ${distanceMeters}m away from the office (allowed radius: ${allowedMeters}m).`,
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM attendance WHERE user_id = ? AND `date` = ?",
      [userId, today]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: "Already checked in today" });
    }

    // Use IST hours/minutes so cloud servers running in UTC calculate late/half-day accurately
    const nowIST = getNowIST();
    const minutesIST = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
    let status = "PRESENT";

    if (minutesIST > 13 * 60) {
      status = "HALF_DAY"; // After 1:00 PM IST
    } else if (minutesIST > 10 * 60 + 40) {
      status = "LATE"; // After 10:40 AM IST
    }

    await db.query(
      "INSERT INTO attendance (user_id, `date`, check_in, status, lat, lng) VALUES (?, ?, NOW(), ?, ?, ?)",
      [userId, today, status, latNum, lngNum]
    );

    req.io.emit("attendance:updated", {
      type: "check-in",
      auto: Boolean(auto),
      userId,
      status,
      timestamp: new Date().toISOString(),
    });

    const msg = auto
      ? `Checked in automatically as ${status}`
      : `Checked in successfully as ${status}`;
    return res.json({ success: true, status, message: msg });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Already checked in today" });
    }
    console.error("Check-in Error:", error.message);
    return res.status(500).json({ error: "Failed to check in" });
  }
}

// Employee: calculate worked hours and record check-out time
async function checkOut(req, res) {
  try {
    const userId = req.user.id;
    const today = getTodayIST();

    const [rows] = await db.query(
      "SELECT id, check_in, status FROM attendance WHERE user_id = ? AND `date` = ? AND check_out IS NULL",
      [userId, today]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: "No active check-in found" });
    }

    const nowIST = getNowIST();
    const checkoutMinutesIST = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
    let finalStatus = rows[0].status || "PRESENT";

    if (checkoutMinutesIST < 13 * 60) {
      finalStatus = "HALF_DAY";
    }

    // Calculate working hours directly inside MySQL using NOW() so Node vs DB timezone
    // differences (e.g. local IST Node + UTC Railway MySQL) never skew total_hours.
    await db.query(
      `UPDATE attendance
       SET check_out = NOW(),
           total_hours = CASE
             WHEN check_in IS NULL THEN NULL
             ELSE ROUND(GREATEST(0, TIMESTAMPDIFF(SECOND, check_in, NOW()) / 3600), 2)
           END,
           status = ?
       WHERE id = ?`,
      [finalStatus, rows[0].id]
    );

    const [updatedRows] = await db.query(
      "SELECT total_hours FROM attendance WHERE id = ?",
      [rows[0].id]
    );
    const totalHours = updatedRows[0]?.total_hours ?? null;

    req.io.emit("attendance:updated", {
      type: "check-out",
      userId,
      status: finalStatus,
      totalHours,
      timestamp: new Date().toISOString(),
    });

    return res.json({
      success: true,
      message: `Checked out successfully. Today's status: ${finalStatus}`,
    });
  } catch (error) {
    console.error("Check-out Error:", error.message);
    return res.status(500).json({ error: "Failed to check out" });
  }
}

// Admin: view daily attendance across all employees for a chosen date
async function getAdminAttendance(req, res) {
  try {
    const targetDate = req.query.date || getTodayIST();
    const sql = `
      SELECT u.id, u.name, u.role, a.check_in, a.check_out, a.total_hours, a.status
      FROM users u
      LEFT JOIN attendance a ON u.id = a.user_id AND a.\`date\` = ?
      WHERE u.role != 'admin'
      ORDER BY u.name ASC
    `;
    const [rows] = await db.query(sql, [targetDate]);
    return res.json(rows);
  } catch (error) {
    console.error("Admin Attendance Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch attendance" });
  }
}

// Employee: list own leave requests
async function getMyLeaveRequests(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM leave_requests WHERE user_id = ? ORDER BY applied_at DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("My Leave Requests Error:", error.message);
    return res.status(500).json({ error: "DB Error" });
  }
}

// Employee: submit a new leave request
async function submitLeaveRequest(req, res) {
  try {
    const userId = req.user.id;
    const { leave_type, start_date, end_date, reason } = req.body;

    if (!start_date || !end_date || !reason) {
      return res.status(400).json({ error: "Start date, end date, and reason are required" });
    }

    await db.query(
      "INSERT INTO leave_requests (user_id, leave_type, start_date, end_date, reason, applied_at) VALUES (?, ?, ?, ?, ?, NOW())",
      [userId, leave_type || "CASUAL", start_date, end_date, reason]
    );

    req.io.emit("leave:created", {
      type: "created",
      userId,
      leave_type,
      reason,
      timestamp: new Date().toISOString(),
    });

    return res.status(201).json({ success: true });
  } catch (error) {
    console.error("Submit Leave Error:", error.message);
    return res.status(500).json({ error: "Failed to submit leave" });
  }
}

// Admin: view all employee leave requests (optionally filtered by date)
async function getAdminLeaveRequests(req, res) {
  try {
    const { date } = req.query;
    let sql = `
      SELECT lr.*, u.name AS user_name
      FROM leave_requests lr
      JOIN users u ON lr.user_id = u.id
    `;
    const params = [];

    if (date) {
      sql += " WHERE ? BETWEEN DATE(lr.start_date) AND DATE(lr.end_date)";
      params.push(date);
    }

    sql += " ORDER BY lr.applied_at DESC";
    const [rows] = await db.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Admin Leave Requests Error:", error.message);
    return res.status(500).json({ error: "Failed to fetch leave requests" });
  }
}

// Admin: approve or reject a leave request
async function updateLeaveStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid leave status" });
    }

    const [result] = await db.query("UPDATE leave_requests SET status = ? WHERE id = ?", [
      status,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Leave request not found" });
    }

    req.io.emit("leave:updated", {
      type: "updated",
      id,
      status,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Update Leave Status Error:", error.message);
    return res.status(500).json({ error: "Update failed" });
  }
}

// Admin: get active office GPS coordinates and allowed radius
async function getOfficeLocation(req, res) {
  try {
    const location = await getActiveOfficeLocation();
    return res.json({
      latitude: location.latitude,
      longitude: location.longitude,
      radius_km: location.radiusKm,
      radius_meters: Math.round(location.radiusKm * 1000),
      source: location.source,
    });
  } catch (error) {
    console.error("Get Office Location Error:", error.message);
    return res.status(500).json({ error: "Failed to load office location" });
  }
}

// Admin: update office GPS coordinates and allowed radius (stored persistently in DB)
async function updateOfficeLocation(req, res) {
  try {
    const lat = Number(req.body.latitude);
    const lng = Number(req.body.longitude);
    const radiusMeters =
      req.body.radius_meters !== undefined ? Number(req.body.radius_meters) : 200;

    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      return res.status(400).json({ error: "Latitude must be between -90 and 90" });
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({ error: "Longitude must be between -180 and 180" });
    }
    if (!Number.isFinite(radiusMeters) || radiusMeters < 10 || radiusMeters > 50000) {
      return res.status(400).json({ error: "Radius must be between 10 and 50000 meters" });
    }

    const radiusKm = Number((radiusMeters / 1000).toFixed(3));
    await ensureOfficeSettingsTable();

    await db.query(
      `INSERT INTO office_settings (id, office_lat, office_lng, radius_km)
       VALUES (1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         office_lat = VALUES(office_lat),
         office_lng = VALUES(office_lng),
         radius_km = VALUES(radius_km)`,
      [lat, lng, radiusKm]
    );

    return res.json({
      success: true,
      latitude: lat,
      longitude: lng,
      radius_km: radiusKm,
      radius_meters: Math.round(radiusKm * 1000),
      message: "Office GPS location updated successfully",
    });
  } catch (error) {
    console.error("Update Office Location Error:", error.message);
    return res.status(500).json({ error: "Failed to update office location" });
  }
}

module.exports = {
  getAttendanceStatus,
  getMyAttendanceLogs,
  getMyAttendanceSummary,
  checkIn,
  checkOut,
  getAdminAttendance,
  getMyLeaveRequests,
  submitLeaveRequest,
  getAdminLeaveRequests,
  updateLeaveStatus,
  getOfficeLocation,
  updateOfficeLocation,
  getActiveOfficeLocation,
};

