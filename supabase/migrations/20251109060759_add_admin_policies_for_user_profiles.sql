/*
  # Add Admin Policies for User Profiles

  ## Problem
  Admins and super admins cannot view other users' profiles due to restrictive RLS policies.
  
  ## Changes
  Add policies to allow admins and super admins to:
  - View all user profiles
  - Update any user profile (for managing users)
  
  ## Security
  - Policies check the user's role in the user_profiles table
  - Only users with 'admin' or 'super_admin' role can access all profiles
*/

-- Allow admins and super admins to view all user profiles
CREATE POLICY "Admins can view all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid()
      AND up.role IN ('admin', 'super_admin')
    )
  );

-- Allow admins and super admins to update any user profile
CREATE POLICY "Admins can update all profiles"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid()
      AND up.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.user_id = auth.uid()
      AND up.role IN ('admin', 'super_admin')
    )
  );
