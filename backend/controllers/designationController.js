const db = require("../config/db");

// Public list of designations for a chosen department (used on registration page)
async function getDesignationsByDepartment(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      "SELECT id, name FROM designations WHERE department_id = ? AND status = 'ACTIVE' ORDER BY name ASC",
      [id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Get Designations By Dept Error:", error.message);
    return res.status(500).json({ error: "Failed to load designations" });
  }
}

// Admin list of all designations with department name and employee count
async function getAdminDesignations(req, res) {
  try {
    const sql = `
      SELECT
        d.id,
        d.name,
        d.department_id,
        dept.name AS department_name,
        d.status,
        d.created_at,
        d.updated_at,
        COUNT(u.id) AS employee_count
      FROM designations d
      LEFT JOIN departments dept ON d.department_id = dept.department_id
      LEFT JOIN users u ON u.designation = d.id
      GROUP BY d.id
      ORDER BY d.id ASC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Error loading designations:", error.message);
    return res.status(500).json({ error: "Failed to load designations!" });
  }
}

async function addDesignation(req, res) {
  try {
    const { name, department_id, status } = req.body;
    if (!name || !department_id) {
      return res.status(400).json({ error: "Designation name and department are required" });
    }

    const cleanStatus = status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    const [result] = await db.query(
      "INSERT INTO designations (name, department_id, status) VALUES (?, ?, ?)",
      [String(name).trim(), department_id, cleanStatus]
    );

    return res.status(201).json({
      id: result.insertId,
      name: String(name).trim(),
      department_id,
      status: cleanStatus,
    });
  } catch (error) {
    console.error("Add Designation Error:", error.message);
    return res.status(500).json({ error: "Failed to add designation!" });
  }
}

async function updateDesignation(req, res) {
  try {
    const { id } = req.params;
    const { name, department_id, status } = req.body;

    if (!name || !department_id) {
      return res.status(400).json({ error: "Designation name and department are required" });
    }

    const cleanStatus = status === "INACTIVE" ? "INACTIVE" : "ACTIVE";
    const [result] = await db.query(
      "UPDATE designations SET name = ?, department_id = ?, status = ? WHERE id = ?",
      [String(name).trim(), department_id, cleanStatus, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Designation not found" });
    }

    return res.json({
      message: "Designation Updated Successfully!",
      id,
      name: String(name).trim(),
      department_id,
      status: cleanStatus,
    });
  } catch (error) {
    console.error("Update Designation Error:", error.message);
    return res.status(500).json({ error: "Failed to update designations!" });
  }
}

async function deleteDesignation(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query("DELETE FROM designations WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Designation not found" });
    }

    return res.json({ message: "Designation Deleted Successfully!" });
  } catch (error) {
    console.error("Delete Designation Error:", error.message);
    return res.status(500).json({ message: "Failed to Delete designation!" });
  }
}

async function exportDesignations(req, res) {
  try {
    const sql = `
      SELECT
        d.id AS Designation_ID,
        d.name AS Designation_Name,
        dept.name AS Department_Name,
        d.status AS Status,
        COUNT(u.id) AS Employee_Count,
        DATE_FORMAT(d.created_at, '%d %b %Y, %h:%i %p') AS Created_At,
        DATE_FORMAT(d.updated_at, '%d %b %Y, %h:%i %p') AS Updated_At
      FROM designations d
      LEFT JOIN departments dept ON d.department_id = dept.department_id
      LEFT JOIN users u ON u.designation = d.id
      GROUP BY d.id
      ORDER BY d.id ASC
    `;
    const [rows] = await db.query(sql);
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Designations Export Error:", error.message);
    return res.status(500).json({ message: "Failed to fetch designations export data" });
  }
}

module.exports = {
  getDesignationsByDepartment,
  getAdminDesignations,
  addDesignation,
  updateDesignation,
  deleteDesignation,
  exportDesignations,
};

