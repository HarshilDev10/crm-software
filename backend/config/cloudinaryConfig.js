const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folderName = 'uploads/users'; // default

    // Determine folder based on route or headers
    // Since we are replacing the existing Multer instances, we need to map the logic
    // The previous logic used req.headers['x-project-name'] etc. to build paths
    // With CloudinaryStorage, we can return a folder string.

    // Check request URL or other indicators to decide folder
    // However, multer runs before the route handler, so we might need multiple storage instances or a smart param function.
    // The existing server.js uses different multer instances: upload (users), uploadTaskFiles, uploadProjectFiles, uploadProjectReportFiles.

    // We can't easily unify them into one 'storage' without knowing which one is being used.
    // So we will export index-able storage creators or just the cloudinary instance to be used in server.js

    return {
      folder: 'uploads', // Default, will be overridden in server.js if we use specific instances there
      public_id: file.originalname.split('.')[0], // Use original name without extension (Cloudinary adds it)
      resource_type: 'auto',
    };
  },
});

module.exports = {
  cloudinary,
  CloudinaryStorage
};
