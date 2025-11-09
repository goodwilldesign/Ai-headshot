/*
  # Add Automatic User Initialization

  1. Changes
    - Create a trigger function to automatically initialize new users
    - This creates user_credits record with starting balance
    - Runs on user creation in auth.users table
    - Uses SECURITY DEFINER to bypass RLS restrictions

  2. Security
    - Function only creates records for the newly created user
    - Default credits are set to 50 (welcome bonus)
    - RLS remains active for all normal operations
*/

-- Create function to initialize new user
CREATE OR REPLACE FUNCTION initialize_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create user credits record with starting balance
  INSERT INTO user_credits (user_id, balance)
  VALUES (NEW.id, 50)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Create trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION initialize_new_user();
