const multer = require("multer");
const os = require("os");

// Store uploaded files temporarily in the OS temp folder before sending them to Cloudinary
const tempStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (req, file, cb) => {
    // Replace spaces and special characters so temporary file paths stay safe on all OSes
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const upload = multer({
  storage: tempStorage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB limit per file
  },
});

module.exports = upload;

