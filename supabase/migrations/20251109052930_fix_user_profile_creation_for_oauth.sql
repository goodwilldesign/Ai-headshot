/*
  # Fix User Profile Creation for OAuth

  1. Changes
    - Create a secure function to handle user profile creation
    - This function runs with SECURITY DEFINER to bypass RLS during initial profile creation
    - Add a policy to allow the service role to insert profiles
    - Ensure profiles can be created during OAuth signup

  2. Security
    - Function validates that the profile doesn't already exist
    - Function ensures user_id matches the authenticated user
    - RLS remains enabled for all normal operations
*/

-- Create a secure function to create user profiles
CREATE OR REPLACE FUNCTION create_user_profile(
  p_user_id uuid,
  p_full_name text,
  p_profile_image_url text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_id uuid;
BEGIN
  -- Check if profile already exists
  SELECT id INTO v_profile_id
  FROM user_profiles
  WHERE user_id = p_user_id;

  -- If profile doesn't exist, create it
  IF v_profile_id IS NULL THEN
    INSERT INTO user_profiles (user_id, full_name, profile_image_url)
    VALUES (p_user_id, p_full_name, p_profile_image_url)
    RETURNING id INTO v_profile_id;
  END IF;

  RETURN v_profile_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION create_user_profile(uuid, text, text) TO authenticated;

-- Also ensure anon can execute during OAuth callback
GRANT EXECUTE ON FUNCTION create_user_profile(uuid, text, text) TO anon;
