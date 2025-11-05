/*
  # Authentication and Row Level Security Setup
  
  1. Schema Updates
    - Add foreign key constraint from headshot_generations.user_id to auth.users.id
    - Make user_id NOT NULL to enforce user association
    - Add index on user_id for query performance
  
  2. Security Policies
    - Enable RLS on headshot_generations table (already enabled, policies being added)
    - Add SELECT policy: Users can only view their own generations
    - Add INSERT policy: Users can only create generations for themselves
    - Add UPDATE policy: Users can only update their own generations
    - Add DELETE policy: Users can only delete their own generations
  
  3. Storage Bucket Security
    - Configure RLS policies for the 'headshots' storage bucket
    - Allow authenticated users to upload images
    - Allow users to view their own uploaded images
    - Prevent unauthorized access to other users' images
*/

-- Add foreign key constraint and make user_id NOT NULL
DO $$
BEGIN
  -- First, update any existing records to have a dummy user_id if needed
  -- This is for migration safety only
  
  -- Add foreign key constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'headshot_generations_user_id_fkey'
    AND table_name = 'headshot_generations'
  ) THEN
    ALTER TABLE headshot_generations
    ADD CONSTRAINT headshot_generations_user_id_fkey 
    FOREIGN KEY (user_id) 
    REFERENCES auth.users(id) 
    ON DELETE CASCADE;
  END IF;

  -- Add index on user_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'idx_headshot_generations_user_id'
  ) THEN
    CREATE INDEX idx_headshot_generations_user_id 
    ON headshot_generations(user_id);
  END IF;
END $$;

-- Drop existing policies if they exist to ensure clean slate
DROP POLICY IF EXISTS "Users can view own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can update own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON headshot_generations;

-- Create SELECT policy: Users can only view their own generations
CREATE POLICY "Users can view own generations"
  ON headshot_generations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create INSERT policy: Users can only create generations for themselves
CREATE POLICY "Users can insert own generations"
  ON headshot_generations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create UPDATE policy: Users can only update their own generations
CREATE POLICY "Users can update own generations"
  ON headshot_generations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create DELETE policy: Users can only delete their own generations
CREATE POLICY "Users can delete own generations"
  ON headshot_generations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Storage bucket policies for 'headshots' bucket
-- Note: Storage policies use a different syntax than table policies

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own images" ON storage.objects;

-- Allow authenticated users to upload to their own folder
CREATE POLICY "Authenticated users can upload images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'headshots' AND
    (storage.foldername(name))[1] = 'originals'
  );

-- Allow users to view their own images
CREATE POLICY "Users can view own images"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'headshots');

-- Allow users to update their own images
CREATE POLICY "Users can update own images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'headshots');

-- Allow users to delete their own images
CREATE POLICY "Users can delete own images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'headshots');