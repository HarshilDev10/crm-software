const fs = require("fs");
const path = require("path");
const cloudinary = require("../config/cloudinary");

// Upload a single Multer temporary file to Cloudinary and remove the temp file afterward
async function uploadToCloudinary(file, folder = "uploads", customPublicId = null) {
  try {
    const originalName = path.parse(file.originalname).name;
    const safeName = originalName.replace(/[^a-zA-Z0-9]/g, "_");
    const publicId = customPublicId || `${Date.now()}_${safeName}`;

    const result = await cloudinary.uploader.upload(file.path, {
      resource_type: "auto",
      folder,
      public_id: publicId,
    });

    return result.secure_url;
  } finally {
    // Always delete the temp file from disk even if Cloudinary upload fails
    if (file && file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
}

// Upload an array of Multer files and return their Cloudinary URLs
async function uploadMultipleToCloudinary(files, folder = "uploads") {
  if (!files || files.length === 0) {
    return [];
  }

  const uploadedUrls = [];
  for (const file of files) {
    try {
      const url = await uploadToCloudinary(file, folder);
      uploadedUrls.push(url);
    } catch (error) {
      console.error(`Failed to upload ${file.originalname} to Cloudinary:`, error.message);
    }
  }

  return uploadedUrls;
}

// Safely parse attachment JSON strings stored in MySQL without crashing on bad input
function parseJsonArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

module.exports = {
  uploadToCloudinary,
  uploadMultipleToCloudinary,
  parseJsonArray,
};
