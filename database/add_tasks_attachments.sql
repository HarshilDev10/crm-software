-- Add attachments column to tasks table
-- Run this migration on your MySQL database

ALTER TABLE tasks
ADD COLUMN IF NOT EXISTS attachments LONGTEXT DEFAULT NULL COMMENT 'JSON array of Cloudinary URLs';

-- Verify the column was added
DESCRIBE tasks;
