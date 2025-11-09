-- Setup Admin User Script
-- This script helps you create your first admin user

-- Step 1: Find your user ID
-- Run this query and note down your user_id
SELECT user_id, full_name, created_at
FROM user_profiles
ORDER BY created_at DESC
LIMIT 10;

-- Step 2: Update user role to admin
-- Replace 'YOUR_USER_ID_HERE' with your actual user_id from Step 1
-- UPDATE user_profiles
-- SET role = 'admin'
-- WHERE user_id = 'YOUR_USER_ID_HERE';

-- For super admin (full access):
-- UPDATE user_profiles
-- SET role = 'super_admin'
-- WHERE user_id = 'YOUR_USER_ID_HERE';

-- Step 3: Verify the change
-- SELECT user_id, full_name, role
-- FROM user_profiles
-- WHERE role IN ('admin', 'super_admin');

-- Optional: View all admin audit logs
-- SELECT
--   al.created_at,
--   up.full_name as admin_name,
--   al.action_type,
--   al.resource_type,
--   al.description
-- FROM admin_audit_logs al
-- LEFT JOIN user_profiles up ON up.user_id = al.admin_id
-- ORDER BY al.created_at DESC
-- LIMIT 20;

-- Optional: View support ticket statistics
-- SELECT
--   status,
--   COUNT(*) as count
-- FROM support_tickets
-- GROUP BY status;

-- Optional: View site settings
-- SELECT key, description, category
-- FROM site_settings
-- ORDER BY category, key;
