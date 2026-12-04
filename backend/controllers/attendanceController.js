const db = require("../config/db");
const { getNowIST, getTodayIST, getMonthYearIST } = require("../utils/dateHelper");
const {
  OFFICE_LAT,
  OFFICE_LONG,
  ALLOWED_RADIUS_KM,
  calculateDistanceKm,
} = require("../utils/geoHelper");

// Employee: get today's check-in/check-out status
async function getAttendanceStatus(req, res) {
  try {
    const today = getTodayIST();
    const [rows] = await db.query(
      "SELECT * FROM attendance WHERE user_id = ? AND `date` = ?",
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
      "SELECT * FROM attendance WHERE user_id = ? ORDER BY `date` DESC LIMIT 30",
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
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END) AS late,
        SUM(CASE WHEN status = 'HALF_DAY' THEN 1 ELSE 0 END) AS half_day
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
    const { latitude, longitude } = req.body;
    const today = getTodayIST();

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "Location access is required to check in" });
    }

    const distanceKm = calculateDistanceKm(
      Number(latitude),
      Number(longitude),
      OFFICE_LAT,
      OFFICE_LONG
    );

    if (distanceKm > ALLOWED_RADIUS_KM) {
      return res
        .status(403)
        .json({ error: "You aren't at your office. Please go to office 😊" });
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
      [userId, today, status, latitude, longitude]
    );

    req.io.emit("attendance:updated", {
      type: "check-in",
      userId,
      status,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: `Checked in successfully as ${status}` });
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

    const checkInTime = new Date(rows[0].check_in);
    const checkOutTime = new Date();
    const totalHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

    const nowIST = getNowIST();
    const checkoutMinutesIST = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
    let finalStatus = rows[0].status || "PRESENT";

    if (checkoutMinutesIST < 13 * 60) {
      finalStatus = "HALF_DAY";
    }

    await db.query(
      "UPDATE attendance SET check_out = NOW(), total_hours = ?, status = ? WHERE id = ?",
      [totalHours, finalStatus, rows[0].id]
    );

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
};

