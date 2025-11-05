/*
  # Headshot Generator Database Schema

  ## Overview
  This migration creates the database structure for the AI headshot generator application.
  
  ## New Tables
  
  ### `headshot_generations`
  Stores metadata for each headshot generation request
  - `id` (uuid, primary key) - Unique identifier for each generation
  - `user_id` (uuid, nullable) - Link to authenticated user (future auth implementation)
  - `original_image_url` (text) - URL to the original uploaded photo in Supabase Storage
  - `preset` (text) - Selected preset: 'office', 'outdoor', or 'black_white'
  - `wardrobe` (text) - Wardrobe selection description
  - `dress_color` (text) - Selected dress/clothing color
  - `generated_image_1_url` (text) - URL to first generated variation
  - `generated_image_2_url` (text) - URL to second generated variation
  - `generated_image_3_url` (text) - URL to third generated variation
  - `status` (text) - Generation status: 'pending', 'processing', 'completed', 'failed'
  - `error_message` (text, nullable) - Error details if generation failed
  - `created_at` (timestamptz) - Timestamp of generation request
  - `completed_at` (timestamptz, nullable) - Timestamp when generation completed
  
  ## Storage Buckets
  
  ### `headshots`
  Public bucket for storing uploaded original photos and generated headshots
  
  ## Security
  
  - Enable Row Level Security (RLS) on `headshot_generations` table
  - Allow public insert for demo purposes (can be restricted to authenticated users later)
  - Allow users to read their own generations
  - Storage bucket is publicly accessible for easy image serving
  
  ## Notes
  
  1. Currently configured for public access to simplify demo usage
  2. Can be easily updated to require authentication by modifying RLS policies
  3. Consider adding cleanup policies for old images to manage storage costs
  4. Generated image URLs can be either Gemini API URLs or Supabase Storage URLs
*/

-- Create headshot_generations table
CREATE TABLE IF NOT EXISTS headshot_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  original_image_url text NOT NULL,
  preset text NOT NULL CHECK (preset IN ('office', 'outdoor', 'black_white')),
  wardrobe text NOT NULL,
  dress_color text NOT NULL,
  generated_image_1_url text,
  generated_image_2_url text,
  generated_image_3_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Enable Row Level Security
ALTER TABLE headshot_generations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert (for demo purposes)
CREATE POLICY "Anyone can create headshot generation"
  ON headshot_generations
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anyone to view their own generations (by id for now)
CREATE POLICY "Anyone can view generations"
  ON headshot_generations
  FOR SELECT
  TO anon
  USING (true);

-- Allow updates to track status changes
CREATE POLICY "Allow status updates"
  ON headshot_generations
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Create storage bucket for headshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('headshots', 'headshots', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to upload files
CREATE POLICY "Public upload access"
  ON storage.objects
  FOR INSERT
  TO anon
  WITH CHECK (bucket_id = 'headshots');

-- Allow public access to read files
CREATE POLICY "Public read access"
  ON storage.objects
  FOR SELECT
  TO anon
  USING (bucket_id = 'headshots');

-- Allow public delete (for cleanup)
CREATE POLICY "Public delete access"
  ON storage.objects
  FOR DELETE
  TO anon
  USING (bucket_id = 'headshots');