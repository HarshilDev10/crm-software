const db = require("../config/db");
const { getTodayIST, getMonthYearIST } = require("../utils/dateHelper");

function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split("T")[0];
}

// Consolidated Admin Dashboard endpoint so the frontend can fetch all stats in one request
async function getAdminDashboardSummary(req, res) {
  try {
    const today = getTodayIST();
    const lastWeek = getDateDaysAgo(7);

    const [[leadSummary]] = await db.query(
      `SELECT
        COUNT(*) AS totalLeads,
        SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) AS leadsToday,
        SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN 1 ELSE 0 END) AS leadsThisMonth,
        SUM(CASE WHEN lead_status = 'CONVERTED' THEN 1 ELSE 0 END) AS convertedLeads,
        SUM(CASE WHEN lead_status = 'LOST' THEN 1 ELSE 0 END) AS lostLeads,
        SUM(CASE WHEN lead_status IN ('NEW', 'IN_PROGRESS', 'FOLLOW_UP') THEN 1 ELSE 0 END) AS pendingLeads,
        SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) AS leadsLastWeek,
        SUM(CASE WHEN lead_status = 'CONVERTED' AND DATE(created_at) = ? THEN 1 ELSE 0 END) AS leadsConvertedLastWeek,
        SUM(CASE WHEN lead_status = 'LOST' AND DATE(created_at) = ? THEN 1 ELSE 0 END) AS lostLeadsLastWeek
      FROM leads`,
      [today, lastWeek, lastWeek, lastWeek]
    );

    const [[taskSummary]] = await db.query(
      `SELECT
        COUNT(*) AS totalTasks,
        SUM(CASE WHEN status = 'TO_DO' THEN 1 ELSE 0 END) AS todoTasks,
        SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS inProgressTasks,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completedTasks,
        SUM(CASE WHEN due_date < CURDATE() AND status != 'COMPLETED' THEN 1 ELSE 0 END) AS overdueTasks
      FROM tasks`
    );

    const [[orgSummary]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM departments) AS totalDepartments,
        (SELECT COUNT(*) FROM designations) AS totalDesignations,
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS totalEmployees`
    );

    const [[attendanceToday]] = await db.query(
      `SELECT
        COUNT(*) AS checkedInToday,
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) AS presentToday,
        SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END) AS lateToday,
        SUM(CASE WHEN status = 'HALF_DAY' THEN 1 ELSE 0 END) AS halfDayToday
      FROM attendance WHERE \`date\` = ?`,
      [today]
    );

    const [recentLeads] = await db.query(
      `SELECT l.*, u.name AS assigned_user_name
       FROM leads l
       LEFT JOIN users u ON l.assigned_to = u.id
       ORDER BY l.id DESC
       LIMIT 12`
    );

    const [monthlyTaskData] = await db.query(`
      SELECT
        YEAR(created_at) AS year,
        MONTH(created_at) AS month_num,
        DATE_FORMAT(created_at, '%b %Y') AS month,
        COUNT(*) AS created,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status != 'COMPLETED' AND due_date < CURDATE() THEN 1 ELSE 0 END) AS overdue
      FROM tasks
      GROUP BY year, month_num, month
      ORDER BY year, month_num
    `);

    const [leadTrends] = await db.query(`
      SELECT
        YEAR(created_at) AS year,
        MONTH(created_at) AS month_num,
        DATE_FORMAT(created_at, '%b %Y') AS month,
        COUNT(*) AS total,
        SUM(CASE WHEN lead_status = 'CONVERTED' THEN 1 ELSE 0 END) AS converted,
        SUM(CASE WHEN lead_status = 'LOST' THEN 1 ELSE 0 END) AS lost
      FROM leads
      GROUP BY year, month_num, month
      ORDER BY year, month_num
    `);

    const [recentActivities] = await db.query(`
      SELECT 'LEAD' AS activity_type, name AS title, lead_status AS detail, created_at FROM leads
      UNION ALL
      SELECT 'TASK' AS activity_type, title, status AS detail, updated_at AS created_at FROM tasks
      UNION ALL
      SELECT 'MEETING' AS activity_type, title, status AS detail, created_at FROM meetings
      ORDER BY created_at DESC
      LIMIT 12
    `);

    return res.json({
      leads: leadSummary,
      tasks: taskSummary,
      organization: orgSummary,
      attendanceToday,
      recentLeads,
      monthlyTaskData,
      leadTrends,
      recentActivities,
    });
  } catch (error) {
    console.error("Admin Dashboard Summary Error:", error.message);
    return res.status(500).json({ error: "Failed to load dashboard summary" });
  }
}

// Consolidated Employee Dashboard endpoint
async function getUserDashboardSummary(req, res) {
  try {
    const userId = req.user.id;
    const { month, year } = getMonthYearIST();

    const [leads] = await db.query(
      "SELECT * FROM leads WHERE assigned_to = ? ORDER BY id DESC",
      [userId]
    );
    const [tasks] = await db.query(
      "SELECT * FROM tasks WHERE assigned_to = ? ORDER BY due_date ASC",
      [userId]
    );
    const [projects] = await db.query(
      "SELECT * FROM projects WHERE assigned_to = ? ORDER BY due_date ASC",
      [userId]
    );
    const [meetings] = await db.query(
      `SELECT m.*
       FROM meetings m
       INNER JOIN meeting_participants mp ON m.id = mp.meeting_id
       WHERE mp.user_id = ?
       ORDER BY m.meeting_date ASC`,
      [userId]
    );
    const [followups] = await db.query(
      "SELECT * FROM followups WHERE assigned_to = ? ORDER BY followup_date DESC",
      [userId]
    );
    const [attendanceRows] = await db.query(
      `SELECT
        COUNT(*) AS total_recorded_days,
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END) AS late,
        SUM(CASE WHEN status = 'HALF_DAY' THEN 1 ELSE 0 END) AS half_day
      FROM attendance
      WHERE user_id = ? AND MONTH(\`date\`) = ? AND YEAR(\`date\`) = ?`,
      [userId, month, year]
    );

    return res.json({
      leads,
      tasks,
      projects,
      meetings,
      followups,
      attendanceSummary: attendanceRows[0] || {
        total_recorded_days: 0,
        present: 0,
        late: 0,
        half_day: 0,
      },
    });
  } catch (error) {
    console.error("User Dashboard Summary Error:", error.message);
    return res.status(500).json({ error: "Failed to load user dashboard" });
  }
}

// --- Legacy Individual Metric Endpoints (preserved so existing pages continue working) ---

async function getMonthlyTaskStats(req, res) {
  try {
    const [rows] = await db.query(`
      SELECT
        YEAR(created_at) AS year,
        MONTH(created_at) AS month_num,
        DATE_FORMAT(created_at, '%b %Y') AS month,
        COUNT(*) AS created,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status != 'COMPLETED' AND due_date < CURDATE() THEN 1 ELSE 0 END) AS overdue
      FROM tasks
      GROUP BY year, month_num, month
      ORDER BY year, month_num
    `);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to load monthly task stats" });
  }
}

async function getLeadsToday(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM leads WHERE DATE(created_at) = ?", [
      getTodayIST(),
    ]);
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load today's leads" });
  }
}

async function getLeadsTodayData(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM leads WHERE created_at >= CURDATE() AND created_at < CURDATE() + INTERVAL 1 DAY"
    );
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to load data!" });
  }
}

async function getConvertedLeads(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'CONVERTED'"
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load converted leads" });
  }
}

async function getConvertedLeadsData(req, res) {
  try {
    const [rows] = await db.query("SELECT * FROM leads WHERE lead_status = 'CONVERTED'");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to load data!" });
  }
}

async function getLostLeads(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'LOST'");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load lost leads" });
  }
}

async function getLostLeadsData(req, res) {
  try {
    const [rows] = await db.query("SELECT * FROM leads WHERE lead_status = 'LOST'");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to load data!" });
  }
}

async function getPendingLeads(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM leads WHERE lead_status IN ('IN_PROGRESS','FOLLOW_UP','NEW')"
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load pending leads" });
  }
}

async function getTotalLeads(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM leads");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load total leads" });
  }
}

async function getMonthlyTotalLeads(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM leads WHERE MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE())"
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load monthly leads" });
  }
}

async function getTotalDepartments(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM departments");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load departments!" });
  }
}

async function getTotalDesignations(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM designations");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to load total designations!" });
  }
}

async function getRecentLeads(req, res) {
  try {
    const [rows] = await db.query("SELECT * FROM leads ORDER BY id DESC LIMIT 3");
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ error: "Failed to load recent leads!" });
  }
}

async function getLeadsLastWeek(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM leads WHERE DATE(created_at) = ?", [
      getDateDaysAgo(7),
    ]);
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch last week leads!" });
  }
}

async function getConvertedLeadsLastWeek(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'CONVERTED' AND DATE(created_at) = ?",
      [getDateDaysAgo(7)]
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch converted last week" });
  }
}

async function getLostLeadsLastWeek(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM leads WHERE lead_status = 'LOST' AND DATE(created_at) = ?",
      [getDateDaysAgo(7)]
    );
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch lost leads last week" });
  }
}

async function getTotalTasks(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM tasks");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Error fetching total tasks!" });
  }
}

async function getTodoTasksCount(req, res) {
  try {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM tasks WHERE status = 'TO_DO'");
    return res.json({ total: rows[0].total });
  } catch (error) {
    return res.status(500).json({ error: "Error fetching todo tasks!" });
  }
}

async function getCompletedTasksCount(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS completed FROM tasks WHERE status = 'COMPLETED'"
    );
    return res.json({ completed: rows[0].completed });
  } catch (error) {
    return res.status(500).json({ error: "Error fetching completed tasks!" });
  }
}

async function getInProgressTasksCount(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS in_progress FROM tasks WHERE status = 'IN_PROGRESS'"
    );
    return res.json({ in_progress: rows[0].in_progress });
  } catch (error) {
    return res.status(500).json({ error: "Error fetching in-progress tasks!" });
  }
}

async function getOverdueTasksCount(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS overdue FROM tasks WHERE due_date < CURDATE() AND status != 'COMPLETED'"
    );
    return res.json({ overdue: rows[0].overdue });
  } catch (error) {
    return res.status(500).json({ error: "Error fetching overdue tasks!" });
  }
}

module.exports = {
  getAdminDashboardSummary,
  getUserDashboardSummary,
  getMonthlyTaskStats,
  getLeadsToday,
  getLeadsTodayData,
  getConvertedLeads,
  getConvertedLeadsData,
  getLostLeads,
  getLostLeadsData,
  getPendingLeads,
  getTotalLeads,
  getMonthlyTotalLeads,
  getTotalDepartments,
  getTotalDesignations,
  getRecentLeads,
  getLeadsLastWeek,
  getConvertedLeadsLastWeek,
  getLostLeadsLastWeek,
  getTotalTasks,
  getTodoTasksCount,
  getCompletedTasksCount,
  getInProgressTasksCount,
  getOverdueTasksCount,
};

