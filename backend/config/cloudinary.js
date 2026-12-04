const cloudinary = require("cloudinary").v2;
require("dotenv").config();

// Configure Cloudinary once using either standard or legacy environment variable names
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET,
});

module.exports = cloudinary;

