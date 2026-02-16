const cloudinary = require('../cloudinary');
const fs = require('fs');
const path = require('path');

/**
 * Upload file to Cloudinary and return URL
 * @param {Object} file - Multer file object
 * @param {String} folder - Cloudinary folder (e.g., 'crm_uploads/tasks')
 * @returns {Promise<Object>} - Cloudinary result object
 */
async function uploadToCloudinary(file, folder = 'crm_uploads') {
    try {
        // Use original filename (without extension) as public_id base if possible
        const originalName = path.parse(file.originalname).name;
        // Sanitize
        const safeName = originalName.replace(/[^a-z0-9]/gi, '_').toLowerCase();

        const result = await cloudinary.uploader.upload(file.path, {
            resource_type: 'auto',
            folder: folder,
            use_filename: true,
            unique_filename: true, // Keep it unique to prevent overwrites
            filename_override: safeName
        });

        // Clean up temp file
        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }

        // Return full result to get public_id if needed, but for now URL
        // We return an object with url and original name to be flexible
        return { url: result.secure_url, originalName: file.originalname, public_id: result.public_id };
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
    const results = await Promise.all(uploadPromises);

    // Return just URLs to maintain backward compatibility with existing code that expects array of strings
    return results.map(r => r.url);
}

module.exports = {
    uploadToCloudinary,
    uploadMultipleToCloudinary
};
