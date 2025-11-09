/*
  # Fix RLS Infinite Recursion with Security Definer Function

  ## Problem
  RLS policies that check user_profiles create infinite recursion because:
  - Policy checks role by querying user_profiles
  - That query triggers RLS policies
  - Which check role by querying user_profiles again
  - Infinite loop!
  
  ## Solution
  Create a SECURITY DEFINER function that bypasses RLS to check if current user is admin.
  Then use this function in RLS policies without causing recursion.
  
  ## Changes
  1. Create a helper function to check if current user is admin (bypasses RLS)
  2. Replace all existing policies with simpler ones using this function
*/

-- Create a security definer function to check if user is admin
-- This function runs with elevated privileges and bypasses RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM user_profiles
    WHERE user_id = auth.uid()
    AND role IN ('admin', 'super_admin')
  );
END;
$$;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles v2" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles v2" ON user_profiles;

-- Create simple, non-recursive policies using the helper function

-- Allow users to read their own profile
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow admins to read all profiles
CREATE POLICY "Admins can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (is_admin());

-- Allow users to insert their own profile
CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow admins to update all profiles
CREATE POLICY "Admins can update all profiles"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Allow admins to delete profiles (in case needed)
CREATE POLICY "Admins can delete profiles"
  ON user_profiles
  FOR DELETE
  TO authenticated
  USING (is_admin());
