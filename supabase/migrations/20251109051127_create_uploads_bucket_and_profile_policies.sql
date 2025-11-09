/*
  # Create Uploads Storage Bucket and Profile Image Policies

  1. Storage
    - Create 'uploads' bucket if it doesn't exist
    - Make it publicly accessible for reading
  
  2. Security Policies
    - Allow authenticated users to upload profile images to their own folder
    - Allow public read access to all files
    - Allow users to update/delete their own profile images
*/

-- Create uploads bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload profile images" ON storage.objects;
DROP POLICY IF EXISTS "Public read access to uploads" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own profile images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own profile images" ON storage.objects;

-- Policy: Allow authenticated users to upload files to profile-images folder
CREATE POLICY "Users can upload profile images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'uploads' 
    AND (storage.foldername(name))[1] = 'profile-images'
  );

-- Policy: Allow public read access to all files in uploads bucket
CREATE POLICY "Public read access to uploads"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'uploads');

-- Policy: Allow users to update their own profile images
CREATE POLICY "Users can update own profile images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'uploads' 
    AND (storage.foldername(name))[1] = 'profile-images'
    AND (SELECT auth.uid()::text) = (regexp_match(name, 'profile-images/([^-]+)-'))[1]
  )
  WITH CHECK (
    bucket_id = 'uploads' 
    AND (storage.foldername(name))[1] = 'profile-images'
  );

-- Policy: Allow users to delete their own profile images
CREATE POLICY "Users can delete own profile images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'uploads' 
    AND (storage.foldername(name))[1] = 'profile-images'
    AND (SELECT auth.uid()::text) = (regexp_match(name, 'profile-images/([^-]+)-'))[1]
  );