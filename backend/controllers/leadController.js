const db = require("../config/db");
const { createNotification } = require("../utils/notificationHelper");

const VALID_LEAD_STATUSES = ["NEW", "IN_PROGRESS", "FOLLOW_UP", "CONVERTED", "LOST"];

// Admin: get every lead with assigned employee name
async function getAllLeads(req, res) {
  try {
    const sql = `
      SELECT l.*, u.name AS assigned_user_name
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id AND u.role = 'user'
      ORDER BY l.id DESC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Get All Leads Error:", error.message);
    return res.status(500).json({ error: "Error Fetching Data!" });
  }
}

// Employee: get only leads assigned to the logged-in user
async function getUserLeads(req, res) {
  try {
    const sql = `
      SELECT l.*, u.name AS assigned_user_name
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      WHERE l.assigned_to = ?
      ORDER BY l.id DESC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Get User Leads Error:", error.message);
    return res.status(500).json({ error: "Error Fetching Data!" });
  }
}

// Get a single lead (admins see any lead; employees only see leads assigned to them)
async function getLeadById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await db.query("SELECT * FROM leads WHERE id = ?", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    const lead = rows[0];
    if (req.user.role !== "admin" && lead.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    return res.json(lead);
  } catch (error) {
    console.error("Get Lead Error:", error.message);
    return res.status(500).json({ error: "Error fetching lead data!" });
  }
}

// Admin: add a new lead
async function addLead(req, res) {
  try {
    const { name, company, email, phone, lead_source, lead_status, priority, description } =
      req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Lead name is required" });
    }

    const sql = `
      INSERT INTO leads (name, company, email, phone, lead_source, lead_status, priority, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      String(name).trim(),
      company || null,
      email || null,
      phone || null,
      lead_source || "OTHER",
      lead_status || "NEW",
      priority || "LOW",
      description || null,
    ]);

    req.io.emit("lead:created", {
      type: "created",
      data: {
        id: result.insertId,
        name,
        company,
        email,
        phone,
        lead_source,
        lead_status,
        priority,
        description,
      },
      timestamp: new Date().toISOString(),
    });

    return res.status(201).json({
      id: result.insertId,
      name,
      company,
      email,
      phone,
      lead_source,
      lead_status,
      priority,
      description,
    });
  } catch (error) {
    console.error("Add Lead Error:", error.message);
    return res.status(500).json({ error: "Error Adding Leads!" });
  }
}

// Admin: update an existing lead
async function updateLead(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      company,
      email,
      phone,
      lead_source,
      lead_status,
      priority,
      description,
      assigned_to,
    } = req.body;

    const assignedUserId = assigned_to === "" || assigned_to === undefined ? null : assigned_to;

    const sql = `
      UPDATE leads
      SET name = ?, company = ?, email = ?, phone = ?, lead_source = ?,
          lead_status = ?, priority = ?, description = ?, assigned_to = ?
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [
      name,
      company || null,
      email || null,
      phone || null,
      lead_source || "OTHER",
      lead_status || "NEW",
      priority || "LOW",
      description || null,
      assignedUserId,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    req.io.emit("lead:updated", {
      type: "updated",
      data: { id, name, lead_status, assigned_to: assignedUserId },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    return res.json({ message: "Lead Updated Successfully!" });
  } catch (error) {
    console.error("Update Lead Error:", error.message);
    return res.status(500).json({ error: "Failed to update lead" });
  }
}

// Admin: delete a single lead
async function deleteLead(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM leads WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    req.io.emit("lead:deleted", {
      type: "deleted",
      id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ message: "Lead Deleted Successfully!" });
  } catch (error) {
    console.error("Delete Lead Error:", error.message);
    return res.status(500).json({ error: "Error Deleting Lead!" });
  }
}

// Admin: bulk delete selected leads
async function deleteMultipleLeads(req, res) {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "No IDs provided" });
    }

    const placeholders = ids.map(() => "?").join(",");
    const [result] = await db.query(`DELETE FROM leads WHERE id IN (${placeholders})`, ids);

    req.io.emit("lead:deleted", {
      type: "deleted",
      ids,
      timestamp: new Date().toISOString(),
    });

    return res.json({ message: "Deleted successfully", deleted: result.affectedRows });
  } catch (error) {
    console.error("Bulk Delete Leads Error:", error.message);
    return res.status(500).json({ error: "Failed to delete leads" });
  }
}

// Admin: assign a lead to an employee and send them a real-time notification
async function assignLead(req, res) {
  try {
    const { id } = req.params;
    const { assigned_to } = req.body;

    if (!assigned_to) {
      return res.status(400).json({ error: "assigned_to is required" });
    }

    const [result] = await db.query("UPDATE leads SET assigned_to = ? WHERE id = ?", [
      assigned_to,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lead not found!" });
    }

    await createNotification(req.io, {
      user_id: assigned_to,
      title: "New Lead Assigned",
      message: `You have been assigned a new lead: ID #${id}`,
      reference_type: "LEAD",
      reference_id: id,
    });

    req.io.emit("lead:assigned", {
      type: "assigned",
      data: { id, assigned_to },
      userId: assigned_to,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: "Lead assigned successfully" });
  } catch (error) {
    console.error("Assign Lead Error:", error.message);
    return res.status(500).json({ error: "Assignment Error!" });
  }
}

// Update lead status (only admins or the assigned employee can update)
async function updateLeadStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!VALID_LEAD_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid lead status" });
    }

    const [rows] = await db.query("SELECT id, name, assigned_to FROM leads WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    const lead = rows[0];
    if (req.user.role !== "admin" && lead.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    await db.query("UPDATE leads SET lead_status = ? WHERE id = ?", [status, id]);

    if (lead.assigned_to) {
      await createNotification(req.io, {
        user_id: lead.assigned_to,
        title: "Lead Status Updated",
        message: `Lead "${lead.name}" status has been changed to ${status}.`,
        reference_type: "LEAD",
        reference_id: id,
      });
    }

    req.io.emit("lead:updated", {
      type: "updated",
      data: { id, lead_status: status },
      userId: req.user.id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Update Lead Status Error:", error.message);
    return res.status(500).json({ error: "Failed to update lead status" });
  }
}

// Mark a lead as IN_PROGRESS when work starts
async function startLeadWork(req, res) {
  try {
    const leadId = req.params.id || req.body.lead_id;
    if (!leadId) {
      return res.status(400).json({ error: "Lead ID is required" });
    }

    const [result] = await db.query(
      "UPDATE leads SET updated_at = NOW(), lead_status = 'IN_PROGRESS' WHERE id = ?",
      [leadId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lead not found" });
    }

    req.io.emit("lead:updated", {
      type: "work_started",
      data: { id: leadId, lead_status: "IN_PROGRESS" },
      userId: req.user.id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Start Lead Work Error:", error.message);
    return res.status(500).json({ error: "Failed to update work start" });
  }
}

// Admin: export leads to Excel format
async function exportLeads(req, res) {
  try {
    const sql = `
      SELECT
        l.name AS 'Lead Name',
        l.company AS 'Company',
        l.email AS 'Email',
        l.phone AS 'Phone',
        l.lead_source AS 'Source',
        l.lead_status AS 'Status',
        l.priority AS 'Priority',
        l.description AS 'Description',
        DATE_FORMAT(l.created_at, '%d %b %Y, %h:%i %p') AS 'Created At',
        DATE_FORMAT(l.updated_at, '%d %b %Y, %h:%i %p') AS 'Updated At'
      FROM leads l
      ORDER BY l.created_at DESC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Leads Export Error:", error.message);
    return res.status(500).json({ message: "Failed to fetch leads export data" });
  }
}

module.exports = {
  getAllLeads,
  getUserLeads,
  getLeadById,
  addLead,
  updateLead,
  deleteLead,
  deleteMultipleLeads,
  assignLead,
  updateLeadStatus,
  startLeadWork,
  exportLeads,
};

