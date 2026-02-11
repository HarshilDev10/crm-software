const cloudinary = require('../config/cloudinary');
const fs = require('fs');

/**
 * Upload file to Cloudinary and return URL
 * @param {Object} file - Multer file object
 * @param {String} folder - Cloudinary folder (e.g., 'crm_uploads/tasks')
 * @returns {Promise<String>} - Cloudinary secure_url
 */
async function uploadToCloudinary(file, folder = 'crm_uploads') {
    try {
        const result = await cloudinary.uploader.upload(file.path, {
            resource_type: 'auto',
            folder: folder,
            use_filename: true,
            unique_filename: true
        });

        // Clean up temp file
        fs.unlinkSync(file.path);

        // Return URL (stored as string in DB, looks like a path to frontend!)
        return result.secure_url;
    } catch (error) {
        // Clean up temp file even on error
        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
        throw error;
    }
}

/**
 * Upload multiple files to Cloudinary
 * @param {Array} files - Array of multer file objects
 * @param {String} folder - Cloudinary folder
 * @returns {Promise<Array>} - Array of Cloudinary URLs
 */
async function uploadMultipleToCloudinary(files, folder = 'crm_uploads') {
    if (!files || files.length === 0) return [];

    const uploadPromises = files.map(file => uploadToCloudinary(file, folder));
    return Promise.all(uploadPromises);
}

module.exports = {
    uploadToCloudinary,
    uploadMultipleToCloudinary
};
