-- Fix tasks table to add URGENT priority option
ALTER TABLE tasks 
MODIFY COLUMN priority ENUM('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'MEDIUM';
