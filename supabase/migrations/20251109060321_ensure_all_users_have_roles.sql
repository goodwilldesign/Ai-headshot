/*
  # Ensure all users have roles assigned

  This migration ensures that any existing users without a role get assigned the default 'user' role.

  ## Changes
  - Updates any user_profiles entries with NULL role to 'user'
  - This is a data fix migration to handle edge cases
*/

-- Update any users without a role to have the default 'user' role
UPDATE user_profiles
SET role = 'user'
WHERE role IS NULL;
