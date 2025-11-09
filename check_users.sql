-- Check all users in the system
SELECT 
  user_id,
  full_name,
  role,
  is_active,
  created_at
FROM user_profiles
ORDER BY created_at DESC;

-- Count users by role
SELECT 
  role,
  COUNT(*) as count
FROM user_profiles
GROUP BY role;
