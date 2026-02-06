const multer = require("multer");
const cloudinary = require("./cloudinary"); // Assuming cloudinary.js is in the same directory or config
const path = require("path");

// 1. Multer Memory Storage
const storage = multer.memoryStorage();

// 2. Image/File Validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip",
    "application/x-rar-compressed",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images, PDFs, Docs, and Zip files are allowed."), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter,
});

// 3. Cloudinary Upload Stream
const uploadStream = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `crm/${folder}`,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );
    stream.end(fileBuffer);
  });
};

// 4. Cloudinary Delete Utility
const deleteFromCloudinary = async (public_id) => {
  try {
    if (!public_id) return;
    const result = await cloudinary.uploader.destroy(public_id);
    return result;
  } catch (error) {
    console.error("Cloudinary Delete Error:", error);
    throw error;
  }
};

module.exports = {
  upload,
  uploadStream,
  deleteFromCloudinary,
};
