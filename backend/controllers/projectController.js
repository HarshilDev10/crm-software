const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
const db = require("../config/db");
const {
  uploadToCloudinary,
  uploadMultipleToCloudinary,
  parseJsonArray,
} = require("../utils/cloudinaryUpload");
const { syncCalendarEvent } = require("../utils/calendarHelper");
const { createNotification } = require("../utils/notificationHelper");
const { resolveLocalUploadPath, sendFilesAsZip } = require("../utils/archiveHelper");

// Admin: list all projects with assigned employee name
async function getAdminProjects(req, res) {
  try {
    const sql = `
      SELECT p.*, u1.name AS assigned_to_name
      FROM projects p
      LEFT JOIN users u1 ON p.assigned_to = u1.id
      ORDER BY p.project_id DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Get Admin Projects Error:", error.message);
    return res.status(500).json({ error: "Error fetching projects!" });
  }
}

// Employee: list projects assigned to the logged-in user along with active session status
async function getUserProjects(req, res) {
  try {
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
        pr.status AS running_status
      FROM projects p
      LEFT JOIN users u2 ON p.assigned_by = u2.id
      LEFT JOIN designations d ON u2.designation = d.id
      LEFT JOIN project_reports pr
        ON p.project_id = pr.project_id
       AND pr.user_id = p.assigned_to
       AND pr.end_time IS NULL
      WHERE p.assigned_to = ?
      ORDER BY p.project_id DESC
    `;
    const [rows] = await db.query(sql, [req.user.id]);
    return res.json(rows);
  } catch (error) {
    console.error("Get User Projects Error:", error.message);
    return res.status(500).json({ error: "Error fetching projects!" });
  }
}

// Admin: create a new project, upload files, sync calendar, and notify assignee
async function addProject(req, res) {
  try {
    const {
      project_name,
      description,
      company_name,
      phone,
      assigned_to,
      email,
      source,
      due_date,
    } = req.body;

    if (!project_name || !due_date) {
      return res.status(400).json({ error: "Project name and due date are required" });
    }

    const assignedBy = req.user.id;
    const assignedUserId = assigned_to || null;
    const folder = `uploads/projects/${String(project_name).replace(/[^a-zA-Z0-9]/g, "_")}`;
    const attachments = await uploadMultipleToCloudinary(req.files, folder);

    const sql = `
      INSERT INTO projects
      (project_name, description, company_name, phone, assigned_to, assigned_by, email, source, due_date, attachments)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      project_name,
      description || null,
      company_name || null,
      phone || null,
      assignedUserId,
      assignedBy,
      email || null,
      source || null,
      due_date,
      JSON.stringify(attachments),
    ]);

    const projectId = result.insertId;
    const formattedDueDate = due_date.includes("T") ? due_date : `${due_date} 23:59:59`;

    try {
      await syncCalendarEvent({
        title: `Project Due: ${project_name}`,
        start_datetime: formattedDueDate,
        end_datetime: formattedDueDate,
        event_type: "project",
        user_id: assignedUserId || assignedBy,
        reference_id: projectId,
        reference_type: "projects",
      });
    } catch (calErr) {
      console.error("Project calendar sync warning:", calErr.message);
    }

    req.io.emit("project:created", {
      type: "created",
      data: { id: projectId, project_name, assigned_to: assignedUserId, due_date, attachments },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    if (assignedUserId) {
      await createNotification(req.io, {
        user_id: assignedUserId,
        title: "New Project Assigned",
        message: `Project: "${project_name}" has been assigned to you.`,
        reference_type: "PROJECT",
        reference_id: projectId,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Project + Calendar Event Created",
      projectId,
      attachments,
    });
  } catch (error) {
    console.error("Add Project Error:", error.message);
    return res.status(500).json({ error: "Failed to add project" });
  }
}

// Admin: assign or reassign a project to an employee
async function assignProject(req, res) {
  try {
    const { user_id, project_id } = req.body;
    const assignedBy = req.user.id;

    if (!user_id || !project_id) {
      return res.status(400).json({ error: "user_id and project_id are required" });
    }

    const [result] = await db.query(
      "UPDATE projects SET assigned_to = ?, assigned_by = ? WHERE project_id = ?",
      [user_id, assignedBy, project_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Project not found!" });
    }

    await db.query(
      "UPDATE calendar_events SET user_id = ? WHERE reference_type = 'projects' AND reference_id = ?",
      [user_id, project_id]
    );

    req.io.emit("project:assigned", {
      type: "assigned",
      data: { id: project_id, assigned_to: user_id, assigned_by: assignedBy },
      userId: user_id,
      timestamp: new Date().toISOString(),
    });

    await createNotification(req.io, {
      user_id,
      title: "New Project Assigned",
      message: `You have been assigned to a project: ID #${project_id}`,
      reference_type: "PROJECT",
      reference_id: project_id,
    });

    return res.json({ success: true, message: "Project assigned successfully!" });
  } catch (error) {
    console.error("Assign Project Error:", error.message);
    return res.status(500).json({ error: "Assignment Error!" });
  }
}

// Admin: edit an existing project and sync its calendar entry
async function editProject(req, res) {
  try {
    const { id } = req.params;
    const {
      project_name,
      due_date,
      company_name,
      email,
      phone,
      description,
      source,
      assigned_to,
    } = req.body;

    const folder = `uploads/projects/${String(project_name || "general").replace(/[^a-zA-Z0-9]/g, "_")}`;
    const newFiles = await uploadMultipleToCloudinary(req.files, folder);
    const existingAttachments = parseJsonArray(req.body.existingAttachments);
    const mergedAttachments = [...existingAttachments, ...newFiles];
    const assignedUserId = assigned_to || null;

    const sql = `
      UPDATE projects
      SET project_name = ?, due_date = ?, company_name = ?, email = ?,
          phone = ?, description = ?, source = ?, attachments = ?, assigned_to = ?
      WHERE project_id = ?
    `;

    const [result] = await db.query(sql, [
      project_name,
      due_date,
      company_name || null,
      email || null,
      phone || null,
      description || null,
      source || null,
      JSON.stringify(mergedAttachments),
      assignedUserId,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    const formattedDueDate = due_date && due_date.includes("T") ? due_date : `${due_date} 23:59:59`;
    const [calRows] = await db.query(
      "SELECT id FROM calendar_events WHERE reference_type = 'projects' AND reference_id = ?",
      [id]
    );

    if (calRows.length > 0) {
      await db.query(
        `UPDATE calendar_events
         SET title = ?, start_datetime = ?, end_datetime = ?, user_id = ?
         WHERE reference_type = 'projects' AND reference_id = ?`,
        [`Project Due: ${project_name}`, formattedDueDate, formattedDueDate, assignedUserId || req.user.id, id]
      );
    } else if (due_date) {
      await syncCalendarEvent({
        title: `Project Due: ${project_name}`,
        start_datetime: formattedDueDate,
        end_datetime: formattedDueDate,
        event_type: "project",
        user_id: assignedUserId || req.user.id,
        reference_id: id,
        reference_type: "projects",
      });
    }

    req.io.emit("project:updated", {
      type: "updated",
      data: { id, project_name, due_date, assigned_to: assignedUserId, attachments: mergedAttachments },
      userId: assignedUserId,
      timestamp: new Date().toISOString(),
    });

    if (assignedUserId) {
      await createNotification(req.io, {
        user_id: assignedUserId,
        title: "Project Updated",
        message: `Project: "${project_name}" has been updated or reassigned to you.`,
        reference_type: "PROJECT",
        reference_id: id,
      });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Edit Project Error:", error.message);
    return res.status(500).json({ error: "Failed to update project" });
  }
}

// Admin: delete project and its linked calendar event
async function deleteProject(req, res) {
  try {
    const { id } = req.params;
    await db.query(
      "DELETE FROM calendar_events WHERE reference_type = 'projects' AND reference_id = ?",
      [id]
    );
    const [result] = await db.query("DELETE FROM projects WHERE project_id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    req.io.emit("project:deleted", {
      type: "deleted",
      id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true });
  } catch (error) {
    console.error("Delete Project Error:", error.message);
    return res.status(500).json({ error: "Failed to delete project" });
  }
}

// Employee: start a tracked project work session
async function startProjectSession(req, res) {
  try {
    const userId = req.user.id;
    const { project_id, description } = req.body;

    if (!project_id) {
      return res.status(400).json({ error: "project_id is required" });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Work update is required" });
    }

    const [active] = await db.query(
      "SELECT report_id FROM project_reports WHERE project_id = ? AND user_id = ? AND status = 'STARTED'",
      [project_id, userId]
    );

    if (active.length > 0) {
      return res.json({ success: true, message: "Project already started" });
    }

    await db.query(
      `INSERT INTO project_reports (project_id, user_id, start_time, start_description, status)
       VALUES (?, ?, NOW(), ?, 'STARTED')`,
      [project_id, userId, description.trim()]
    );

    return res.json({ success: true, message: "Project started" });
  } catch (error) {
    console.error("Start Project Session Error:", error.message);
    return res.status(500).json({ error: "Failed to start project" });
  }
}

// Employee: close active project work session with optional report attachments
async function closeProjectSession(req, res) {
  try {
    const { project_id, description } = req.body;
    const userId = req.user.id;

    if (!project_id) {
      return res.status(400).json({ error: "project_id is required" });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: "Work update is required" });
    }

    const [projectRows] = await db.query(
      "SELECT project_name FROM projects WHERE project_id = ?",
      [project_id]
    );
    const projectName = projectRows.length > 0 ? projectRows[0].project_name : "general";
    const folder = `uploads/project_reports/${projectName.replace(/[^a-zA-Z0-9]/g, "_")}`;
    const attachments = await uploadMultipleToCloudinary(req.files, folder);

    const [result] = await db.query(
      `UPDATE project_reports
       SET end_time = NOW(), close_description = ?, status = 'CLOSED',
           attachments = CASE WHEN ? > 0 THEN ? ELSE attachments END
       WHERE project_id = ? AND user_id = ? AND status = 'STARTED' AND end_time IS NULL`,
      [
        description.trim(),
        attachments.length,
        JSON.stringify(attachments),
        project_id,
        userId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ error: "No active session found to close" });
    }

    return res.json({ success: true, message: "Project closed successfully" });
  } catch (error) {
    console.error("Close Project Session Error:", error.message);
    return res.status(500).json({ error: "Failed to close project" });
  }
}

// Helper to compress a non-zip file into a temporary ZIP before uploading to Cloudinary
async function zipFileForCompletion(filePath, safeProjectName) {
  const zipPath = path.join(path.dirname(filePath), `${Date.now()}_${safeProjectName}.zip`);
  const output = fs.createWriteStream(zipPath);
  const archive = archiver("zip", { zlib: { level: 9 } });

  await new Promise((resolve, reject) => {
    output.on("close", resolve);
    archive.on("error", reject);
    archive.pipe(output);
    archive.file(filePath, { name: path.basename(filePath) });
    archive.finalize();
  });

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  return zipPath;
}

// Employee: mark an assigned project as COMPLETED (fixes column name to completion_description)
async function completeProject(req, res) {
  try {
    const { id } = req.params;
    const { description } = req.body;
    const existingFilesList = parseJsonArray(req.body.existingAttachments);

    if ((!req.files || req.files.length === 0) && existingFilesList.length === 0) {
      return res.status(400).json({ error: "At least one file is required for completion" });
    }

    const [projectRows] = await db.query(
      "SELECT project_name FROM projects WHERE project_id = ? AND assigned_to = ?",
      [id, req.user.id]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ error: "Project not found or not assigned to you" });
    }

    const safeProjectName = projectRows[0].project_name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    const folder = `uploads/projects/${safeProjectName}`;
    const newFiles = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        let uploadTargetPath = file.path;
        let uploadOriginalName = file.originalname;

        if (path.extname(file.path).toLowerCase() !== ".zip") {
          uploadTargetPath = await zipFileForCompletion(file.path, safeProjectName);
          uploadOriginalName = path.basename(uploadTargetPath);
        }

        const url = await uploadToCloudinary(
          { path: uploadTargetPath, originalname: uploadOriginalName },
          folder
        );
        newFiles.push(url);
      }
    }

    const finalFiles = [...existingFilesList, ...newFiles];

    await db.query(
      "UPDATE projects SET status = 'COMPLETED', attachments = ?, completion_description = ? WHERE project_id = ? AND assigned_to = ?",
      [JSON.stringify(finalFiles), description || null, id, req.user.id]
    );

    req.io.emit("project:updated", {
      type: "completed",
      data: { id, status: "COMPLETED" },
      userId: req.user.id,
      timestamp: new Date().toISOString(),
    });

    return res.json({ success: true, message: "Project marked as completed" });
  } catch (error) {
    console.error("Complete Project Error:", error.message);
    return res.status(500).json({ error: "Failed to complete project" });
  }
}

// Employee: reopen a completed project back to IN_PROGRESS
async function reopenProject(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query(
      "UPDATE projects SET status = 'IN_PROGRESS' WHERE project_id = ? AND assigned_to = ?",
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Project not found or access denied" });
    }

    return res.json({ success: true, message: "Project reopened successfully" });
  } catch (error) {
    console.error("Reopen Project Error:", error.message);
    return res.status(500).json({ error: "Failed to reopen project" });
  }
}

// Admin: list all project work session reports
async function getProjectReports(req, res) {
  try {
    const sql = `
      SELECT
        pr.report_id,
        pr.project_id,
        p.project_name,
        p.status AS project_status,
        pr.user_id,
        u.name AS user_name,
        pr.start_time AS started_at,
        pr.end_time AS closed_at,
        pr.start_description,
        pr.close_description,
        pr.attachments,
        CASE
          WHEN pr.end_time IS NULL THEN 'WORKING'
          ELSE 'CLOSED'
        END AS report_status
      FROM project_reports pr
      JOIN projects p ON pr.project_id = p.project_id
      JOIN users u ON pr.user_id = u.id
      ORDER BY pr.start_time DESC
    `;
    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("Project Reports Error:", error.message);
    return res.status(500).json({ error: "Error fetching project reports" });
  }
}

// Admin: download report attachments (single file or ZIP)
async function downloadReportAttachments(req, res) {
  try {
    const { reportId } = req.params;
    const [rows] = await db.query(
      `SELECT pr.attachments, p.project_name
       FROM project_reports pr
       JOIN projects p ON pr.project_id = p.project_id
       WHERE pr.report_id = ?`,
      [reportId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    const attachments = parseJsonArray(rows[0].attachments);
    if (attachments.length === 0) {
      return res.status(400).json({ error: "No files available" });
    }

    if (attachments.length === 1 && attachments[0].startsWith("http")) {
      return res.redirect(attachments[0]);
    }

    if (attachments.length === 1 && !attachments[0].startsWith("http")) {
      const localPath = resolveLocalUploadPath(attachments[0]);
      if (localPath) return res.download(localPath);
      return res.status(404).json({ error: "File not found on server" });
    }

    const safeName = (rows[0].project_name || `Report_${reportId}`)
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();
    await sendFilesAsZip(res, `${safeName}.zip`, attachments);
  } catch (error) {
    console.error("Download Report Files Error:", error.message);
    if (!res.headersSent) {
      return res.status(500).json({ error: "Download failed" });
    }
  }
}

// Download all attachments of a project as ZIP (admin or assigned employee)
async function downloadAllProjectFiles(req, res) {
  try {
    const { projectId } = req.params;
    const [rows] = await db.query("SELECT * FROM projects WHERE project_id = ?", [projectId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = rows[0];
    if (req.user.role !== "admin" && project.assigned_to !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const files = parseJsonArray(project.attachments);
    if (files.length === 0) {
      return res.status(400).json({ error: "No files to download" });
    }

    const safeName = (project.project_name || `Project_${projectId}`)
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();
    await sendFilesAsZip(res, `${safeName}.zip`, files);
  } catch (error) {
    console.error("Download All Project Files Error:", error.message);
    if (!res.headersSent) {
      return res.status(500).json({ error: "Failed to generate project archive" });
    }
  }
}

// Legacy single project file download
function downloadSingleProjectFile(req, res) {
  const relativePath = req.query.path;
  if (!relativePath) {
    return res.status(400).json({ error: "File path required" });
  }

  if (relativePath.startsWith("http")) {
    return res.redirect(relativePath);
  }

  const localPath = resolveLocalUploadPath(relativePath);
  if (!localPath) {
    return res.status(404).json({ error: "File not found" });
  }

  return res.download(localPath);
}

module.exports = {
  getAdminProjects,
  getUserProjects,
  addProject,
  assignProject,
  editProject,
  deleteProject,
  startProjectSession,
  closeProjectSession,
  completeProject,
  reopenProject,
  getProjectReports,
  downloadReportAttachments,
  downloadAllProjectFiles,
  downloadSingleProjectFile,
};

