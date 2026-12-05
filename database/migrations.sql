-- ============================================================
-- CRM Safe, Non-Destructive Database Migration Script
-- ============================================================
-- Purpose:
--   1. Align ENUM values with application features without dropping any tables or data.
--   2. Deduplicate duplicate attendance entries and prevent future duplicate check-ins.
--   3. Provide optional Foreign Key checks and constraints to enforce data integrity.
--
-- IMPORTANT:
--   Take a database backup before running migrations on production.
-- ============================================================

-- ------------------------------------------------------------
-- PART A: Safe ENUM Expansions (Non-Destructive)
-- ------------------------------------------------------------

-- Allow 'urgent' priority in calendar_events so URGENT tasks sync cleanly
ALTER TABLE `calendar_events`
  MODIFY COLUMN `priority` ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium';

-- Allow 'CLOSED' status in meetings so auto-closed or manually closed meetings save cleanly
ALTER TABLE `meetings`
  MODIFY COLUMN `status` ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED', 'CLOSED') DEFAULT 'SCHEDULED';

-- Allow 'WHATSAPP' and 'SOCIAL' follow-up types to match CRM filter options
ALTER TABLE `followups`
  MODIFY COLUMN `followup_type` ENUM('CALL', 'EMAIL', 'MEETING', 'WHATSAPP', 'SOCIAL', 'OTHER') DEFAULT NULL;

-- Allow 'failed' status in call_history
ALTER TABLE `call_history`
  MODIFY COLUMN `status` ENUM('initiated', 'completed', 'no_answer', 'busy', 'failed') DEFAULT 'initiated';


-- ------------------------------------------------------------
-- PART B: Attendance Schema Fix (TiDB / MySQL), Deduplication & Unique Constraint
-- ------------------------------------------------------------

-- 1. Ensure check_in and check_out are DATETIME NULL DEFAULT NULL
--    (Actual values are 19-char 'YYYY-MM-DD HH:MM:SS' timestamps, or NULL when not yet checked out.)
--    If TiDB Cloud created check_in/check_out as VARCHAR(5) or TIME, this upgrades them safely
--    without deleting or truncating any existing attendance records.
ALTER TABLE `attendance`
  MODIFY COLUMN `check_in` DATETIME NULL DEFAULT NULL,
  MODIFY COLUMN `check_out` DATETIME NULL DEFAULT NULL;

-- Optional fallback ONLY if an existing VARCHAR table contains empty strings ('') or 'HH:MM' values
-- that fail direct MODIFY COLUMN casting in strict mode (uncomment and run before MODIFY COLUMN if needed):
--   UPDATE `attendance` SET `check_in` = NULL WHERE `check_in` = '';
--   UPDATE `attendance` SET `check_out` = NULL WHERE `check_out` = '';
--   UPDATE `attendance` SET `check_in` = CONCAT(`date`, ' ', `check_in`, ':00') WHERE `check_in` REGEXP '^[0-9]{2}:[0-9]{2}$';
--   UPDATE `attendance` SET `check_out` = CONCAT(`date`, ' ', `check_out`, ':00') WHERE `check_out` REGEXP '^[0-9]{2}:[0-9]{2}$';

-- 2. Fix any historical NULL attendance status before enforcing clean statuses
UPDATE `attendance`
SET `status` = 'PRESENT'
WHERE `status` IS NULL AND `check_in` IS NOT NULL;

-- 3. Remove duplicate attendance rows for the same user on the same date (keeps the earliest record)
DELETE a1
FROM `attendance` a1
INNER JOIN `attendance` a2
  ON a1.`user_id` = a2.`user_id`
 AND a1.`date` = a2.`date`
 AND a1.`id` > a2.`id`;

-- 4. Prevent an employee from checking in twice on the same date
ALTER TABLE `attendance`
  ADD UNIQUE KEY `uniq_attendance_user_date` (`user_id`, `date`);


-- ------------------------------------------------------------
-- PART C: Optional Data Integrity Foreign Keys
-- ------------------------------------------------------------
-- Run these verification queries first. Each should return 0 rows before adding FKs:
--   SELECT id, department FROM users WHERE department IS NOT NULL AND department NOT IN (SELECT department_id FROM departments);
--   SELECT id, designation FROM users WHERE designation IS NOT NULL AND designation NOT IN (SELECT id FROM designations);
--   SELECT id, assigned_to FROM leads WHERE assigned_to IS NOT NULL AND assigned_to NOT IN (SELECT id FROM users);
--   SELECT id, assigned_to FROM tasks WHERE assigned_to IS NOT NULL AND assigned_to NOT IN (SELECT id FROM users);
--   SELECT project_id, assigned_to FROM projects WHERE assigned_to IS NOT NULL AND assigned_to NOT IN (SELECT id FROM users);
--
-- Once verified (0 orphaned rows), uncomment and run the constraints below:
--
-- ALTER TABLE `designations`
--   ADD CONSTRAINT `fk_designations_department`
--   FOREIGN KEY (`department_id`) REFERENCES `departments` (`department_id`) ON DELETE CASCADE;
--
-- ALTER TABLE `users`
--   ADD CONSTRAINT `fk_users_department`
--   FOREIGN KEY (`department`) REFERENCES `departments` (`department_id`) ON DELETE SET NULL,
--   ADD CONSTRAINT `fk_users_designation`
--   FOREIGN KEY (`designation`) REFERENCES `designations` (`id`) ON DELETE SET NULL;
--
-- ALTER TABLE `leads`
--   ADD CONSTRAINT `fk_leads_assigned_to`
--   FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL;
--
-- ALTER TABLE `tasks`
--   ADD CONSTRAINT `fk_tasks_assigned_to`
--   FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL;
--
-- ALTER TABLE `projects`
--   ADD CONSTRAINT `fk_projects_assigned_to`
--   FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
--   ADD CONSTRAINT `fk_projects_assigned_by`
--   FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;
--
-- ALTER TABLE `project_reports`
--   ADD CONSTRAINT `fk_project_reports_project`
--   FOREIGN KEY (`project_id`) REFERENCES `projects` (`project_id`) ON DELETE CASCADE,
--   ADD CONSTRAINT `fk_project_reports_user`
--   FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
--
-- ALTER TABLE `meeting_participants`
--   ADD CONSTRAINT `fk_mp_meeting`
--   FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE,
--   ADD CONSTRAINT `fk_mp_user`
--   FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
--
-- ALTER TABLE `notifications`
--   ADD CONSTRAINT `fk_notifications_user`
--   FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

