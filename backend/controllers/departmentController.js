const db = require("../config/db");

// Public list of departments used by the registration dropdown
async function getPublicDepartments(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT department_id, name FROM departments WHERE status = 'ACTIVE' ORDER BY name ASC"
    );
    return res.json(rows);
  } catch (error) {
    console.error("Public Departments Error:", error.message);
    return res.status(500).json({ error: "Error fetching departments!" });
  }
}

// Admin list of all departments along with employee counts
async function getAdminDepartments(req, res) {
  try {
    const sql = `
      SELECT
        d.department_id,
        d.name,
        d.description,
        d.status,
        d.created_at,
        d.updated_at,
        COUNT(u.id) AS employee_count
      FROM departments d
      LEFT JOIN users u ON u.department = d.department_id
      GROUP BY d.department_id
      ORDER BY d.department_id ASC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Error loading departments:", error.message);
    return res.status(500).json({ error: "Failed to load departments!" });
  }
}

async function addDepartment(req, res) {
  try {
    const { name, description, status } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Department name is required" });
    }

    const cleanStatus = status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    const [result] = await db.query(
      "INSERT INTO departments (name, description, status) VALUES (?, ?, ?)",
      [String(name).trim(), description || "", cleanStatus]
    );

    return res.status(201).json({
      department_id: result.insertId,
      name: String(name).trim(),
      description: description || "",
      status: cleanStatus,
    });
  } catch (error) {
    console.error("Add Department Error:", error.message);
    return res.status(500).json({ error: "Failed to add department!" });
  }
}

async function updateDepartment(req, res) {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "Department name is required" });
    }

    const cleanStatus = status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    const [result] = await db.query(
      "UPDATE departments SET name = ?, description = ?, status = ? WHERE department_id = ?",
      [String(name).trim(), description || "", cleanStatus, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Department not found" });
    }

    return res.json({
      message: "Department Updated Successfully!",
      id,
      name: String(name).trim(),
      description: description || "",
      status: cleanStatus,
    });
  } catch (error) {
    console.error("Update Department Error:", error.message);
    return res.status(500).json({ error: "Failed to update department!" });
  }
}

async function deleteDepartment(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM departments WHERE department_id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Department not found" });
    }

    return res.json({ message: "Department Deleted Successfully!" });
  } catch (error) {
    console.error("Delete Department Error:", error.message);
    return res.status(500).json({ message: "Failed to Delete department!" });
  }
}

async function exportDepartments(req, res) {
  try {
    const sql = `
      SELECT
        d.department_id AS "Department ID",
        d.name AS "Department Name",
        d.status AS "Status",
        COUNT(u.id) AS "Employees"
      FROM departments d
      LEFT JOIN users u ON u.department = d.department_id
      GROUP BY d.department_id
      ORDER BY d.department_id ASC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Departments Export Error:", error.message);
    return res.status(500).json({ message: "Failed to fetch departments export data" });
  }
}

module.exports = {
  getPublicDepartments,
  getAdminDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  exportDepartments,
};

