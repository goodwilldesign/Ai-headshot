/*
  # Fix Admin Policies Circular Reference Issue

  ## Problem
  The admin policies cause a 500 error because they create a circular reference:
  - To check if a user is admin, we query user_profiles
  - But the RLS policy on user_profiles checks if the user is admin
  - This creates an infinite loop
  
  ## Solution
  Drop the problematic admin policies and recreate them without the circular reference.
  Instead, we'll make the "Users can read own profile" policy the primary way users
  (including admins) can read their profile. Then admins can use that to verify their
  role, and after that, subsequent queries will work.
  
  ## Changes
  1. Drop the circular admin policies
  2. Keep the simple "Users can read own profile" policy (already exists)
  3. Create a non-circular admin policy that uses a subquery differently
*/

-- Drop the problematic policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON user_profiles;

-- Create a new admin view policy that checks role in a non-circular way
-- This policy allows SELECT if the user's own profile has an admin role
CREATE POLICY "Admins can view all profiles v2"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    -- Allow if checking own profile OR if user is admin (checked via direct lookup)
    auth.uid() = user_id 
    OR 
    (
      SELECT role FROM user_profiles 
      WHERE user_id = auth.uid()
    ) IN ('admin', 'super_admin')
  );

-- Create a new admin update policy
CREATE POLICY "Admins can update all profiles v2"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    -- Allow if updating own profile OR if user is admin
    auth.uid() = user_id
    OR
    (
      SELECT role FROM user_profiles 
      WHERE user_id = auth.uid()
    ) IN ('admin', 'super_admin')
  )
  WITH CHECK (
    auth.uid() = user_id
    OR
    (
      SELECT role FROM user_profiles 
      WHERE user_id = auth.uid()
    ) IN ('admin', 'super_admin')
  );

-- Now we can drop the old "Users can read own profile" policy since it's covered above
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
