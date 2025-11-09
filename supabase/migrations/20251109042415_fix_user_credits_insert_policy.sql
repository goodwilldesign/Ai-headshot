/*
  # Fix User Credits RLS Policy

  1. Changes
    - Add INSERT policy for user_credits table to allow users to create their own credit record
    - This fixes the RLS violation error when new users try to initialize their credits

  2. Security
    - Policy ensures users can only insert records for themselves
    - Maintains security while allowing necessary initialization
*/

-- Add INSERT policy for user_credits
CREATE POLICY "Users can insert own credits"
  ON user_credits FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
