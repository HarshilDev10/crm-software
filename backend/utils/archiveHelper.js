const fs = require("fs");
const path = require("path");
const axios = require("axios");
const archiver = require("archiver");

const UPLOADS_ROOT = path.resolve(__dirname, "..", "uploads");

// Recursively search inside backend/uploads for legacy local files
function searchInFolders(baseDir, targetFilename) {
  if (!fs.existsSync(baseDir)) return null;

  const items = fs.readdirSync(baseDir);
  for (const item of items) {
    const fullPath = path.join(baseDir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const found = searchInFolders(fullPath, targetFilename);
      if (found) return found;
    } else if (item === targetFilename || item === targetFilename.replace(/^\d+_/, "")) {
      return fullPath;
    }
  }

  return null;
}

// Resolve a local file path safely so users cannot read files outside backend/uploads
function resolveLocalUploadPath(filePath) {
  let relativePath = String(filePath || "");
  if (relativePath.startsWith("/uploads/")) {
    relativePath = relativePath.replace("/uploads/", "");
  } else if (relativePath.startsWith("/")) {
    relativePath = relativePath.substring(1);
  }

  const candidate = path.resolve(UPLOADS_ROOT, relativePath);
  if (candidate.startsWith(UPLOADS_ROOT) && fs.existsSync(candidate)) {
    return candidate;
  }

  const cleanFilename = path.basename(relativePath);
  return searchInFolders(UPLOADS_ROOT, cleanFilename);
}

// Append either a remote Cloudinary URL or a local file to a ZIP archive stream
async function appendFileToArchive(archive, filePath) {
  const cleanFilename = path.basename(filePath);

  if (filePath.startsWith("http")) {
    try {
      const response = await axios.get(filePath, { responseType: "stream" });
      archive.append(response.data, { name: cleanFilename });
    } catch (error) {
      console.error(`Failed to fetch remote file (${filePath}):`, error.message);
    }
    return;
  }

  const localPath = resolveLocalUploadPath(filePath);
  if (localPath) {
    archive.file(localPath, { name: cleanFilename });
  }
}

// Stream multiple attachments as a single downloadable ZIP file
async function sendFilesAsZip(res, zipFileName, filePaths) {
  const archive = archiver("zip", { zlib: { level: 9 } });

  archive.on("error", (err) => {
    console.error("ZIP Archive Error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to generate ZIP archive" });
    }
  });

  res.attachment(zipFileName);
  archive.pipe(res);

  for (const filePath of filePaths) {
    await appendFileToArchive(archive, filePath);
  }

  await archive.finalize();
}

module.exports = {
  resolveLocalUploadPath,
  sendFilesAsZip,
};

