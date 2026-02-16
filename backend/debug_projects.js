const db = require("./db");
const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

async function debug() {
    const result = {};
    const userId = 1; // Testing with known user ID

    const sql = `
    SELECT 
      p.project_id,
      p.project_name,
      p.company_name,
      p.due_date,
      p.email,
      p.phone,
      p.description,
      p.source,
      p.status,
      p.attachments,
      u2.name AS assigned_by_name,
      d.name AS assigned_by_designation,
      pr.status AS running_status,
      p.completion_desc AS completion_description
    FROM projects p
    LEFT JOIN users u2 ON p.assigned_by = u2.id
    LEFT JOIN designations d ON u2.designation = d.id
    LEFT JOIN project_reports pr
      ON p.project_id = pr.project_id
      AND pr.end_time IS NULL
    WHERE p.assigned_to = ?
  `;

    db.query(sql, [userId], (err, projects) => {
        if (err) {
            result.error = err;
            console.error("Query Failed:", err);
        } else {
            result.projects = projects;
            console.log("Query Successful! Rows found:", projects.length);
        }
        fs.writeFileSync("debug_query_test.json", JSON.stringify(result, null, 2));
        process.exit();
    });
}

debug();
