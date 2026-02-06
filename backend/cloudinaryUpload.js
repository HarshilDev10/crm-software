const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const createCloudinaryStorage = (folderName) =>
  new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `crm/${folderName}`,
      resource_type: "auto", // image, pdf, zip, etc
      allowed_formats: [
        "jpg",
        "jpeg",
        "png",
        "pdf",
        "doc",
        "docx",
        "zip",
        "rar",
      ],
    },
  });

const uploadToCloudinary = (folderName) =>
  multer({
    storage: createCloudinaryStorage(folderName),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  });

module.exports = uploadToCloudinary;
