/*
  # Remove Remaining Anonymous Access Policies

  ## Security Fix
  Remove the remaining policy that allows anonymous users to view all headshot generations.
  Only authenticated users should be able to view their own data.

  ## Changes
  - Drop "Anyone can view generations" policy on headshot_generations table
*/

-- Remove policy that allows anonymous users to view all generations
DROP POLICY IF EXISTS "Anyone can view generations" ON headshot_generations;
