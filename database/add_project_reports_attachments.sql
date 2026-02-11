-- Add attachments column to project_reports table
-- This column stores file paths as JSON array for project report attachments

ALTER TABLE project_reports 
ADD COLUMN IF NOT EXISTS attachments JSON DEFAULT NULL AFTER close_description;
