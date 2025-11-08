/*
  # Fix Storage Policies for Generated Images

  1. Updates
    - Update the INSERT policy to allow uploads to both 'originals' and 'generated' folders
    - This enables the app to upload both original uploaded photos and AI-generated headshots

  2. Security
    - Maintains authentication requirement
    - Restricts to 'headshots' bucket only
    - Allows uploads to 'originals' and 'generated' folders
*/

-- Drop and recreate the upload policy to include 'generated' folder
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;

CREATE POLICY "Authenticated users can upload images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'headshots' AND
    ((storage.foldername(name))[1] = 'originals' OR (storage.foldername(name))[1] = 'generated')
  );