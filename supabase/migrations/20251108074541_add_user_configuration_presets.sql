/*
  # Add User Configuration Presets

  1. New Tables
    - `user_configuration_presets`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `name` (text) - User-given name for the preset
      - `preset` (text) - Background style preset
      - `wardrobe` (text) - Wardrobe selection
      - `dress_color` (text) - Color selection
      - `pose` (text) - Pose option
      - `framing` (text) - Framing option
      - `is_favorite` (boolean) - Whether this is a favorite
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `configuration_templates`
      - `id` (uuid, primary key)
      - `name` (text) - Template name (e.g., "Professional Blue Suit")
      - `description` (text) - Short description
      - `preset` (text) - Background style preset
      - `wardrobe` (text) - Wardrobe selection
      - `dress_color` (text) - Color selection
      - `pose` (text) - Pose option
      - `framing` (text) - Framing option
      - `is_recommended` (boolean) - Whether to show as recommended
      - `category` (text) - professional, creative, casual
      - `preview_image_url` (text, nullable) - Preview image URL
      - `sort_order` (integer) - Display order
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Users can read all configuration templates
    - Users can only manage their own presets
    - Authenticated users can create, read, update, delete their own presets

  3. Indexes
    - Add index on user_id for faster queries
    - Add index on is_recommended for templates
*/

-- Create user_configuration_presets table
CREATE TABLE IF NOT EXISTS user_configuration_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  preset text NOT NULL,
  wardrobe text NOT NULL,
  dress_color text NOT NULL,
  pose text DEFAULT 'front_view',
  framing text DEFAULT 'headshot',
  is_favorite boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create configuration_templates table
CREATE TABLE IF NOT EXISTS configuration_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  preset text NOT NULL,
  wardrobe text NOT NULL,
  dress_color text NOT NULL,
  pose text DEFAULT 'front_view',
  framing text DEFAULT 'headshot',
  is_recommended boolean DEFAULT false,
  category text NOT NULL,
  preview_image_url text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_user_presets_user_id ON user_configuration_presets(user_id);
CREATE INDEX IF NOT EXISTS idx_user_presets_favorites ON user_configuration_presets(user_id, is_favorite) WHERE is_favorite = true;
CREATE INDEX IF NOT EXISTS idx_templates_recommended ON configuration_templates(is_recommended, sort_order) WHERE is_recommended = true;
CREATE INDEX IF NOT EXISTS idx_templates_category ON configuration_templates(category, sort_order);

-- Enable RLS
ALTER TABLE user_configuration_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuration_templates ENABLE ROW LEVEL SECURITY;

-- Policies for user_configuration_presets
CREATE POLICY "Users can view own presets"
  ON user_configuration_presets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own presets"
  ON user_configuration_presets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own presets"
  ON user_configuration_presets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own presets"
  ON user_configuration_presets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies for configuration_templates (read-only for all authenticated users)
CREATE POLICY "Anyone can view templates"
  ON configuration_templates FOR SELECT
  TO authenticated
  USING (true);

-- Insert some recommended configuration templates
INSERT INTO configuration_templates (name, description, preset, wardrobe, dress_color, pose, framing, is_recommended, category, sort_order)
VALUES
  ('Professional Navy', 'Classic business professional with navy suit', 'office', 'business_suit', 'navy', 'front_view', 'headshot', true, 'professional', 1),
  ('Executive Charcoal', 'Premium executive look with charcoal suit', 'executive', 'business_suit', 'charcoal', 'front_view', 'headshot', true, 'professional', 2),
  ('Smart Casual Blue', 'Modern business casual with blazer', 'modern', 'blazer', 'royal_blue', 'front_view', 'headshot', true, 'professional', 3),
  ('Startup Friendly', 'Approachable startup casual style', 'startup_casual', 'smart_casual', 'light_blue', 'front_view', 'headshot', true, 'casual', 4),
  ('Creative Professional', 'Artistic yet professional appearance', 'creative', 'business_casual', 'forest_green', 'front_view', 'headshot', true, 'creative', 5),
  ('Natural Outdoor', 'Relaxed outdoor natural setting', 'outdoor', 'casual', 'olive', 'standing', 'three_quarter', true, 'creative', 6),
  ('Corporate Black', 'Traditional corporate with black suit', 'corporate', 'business_suit', 'black', 'front_view', 'headshot', false, 'professional', 7),
  ('Academic Scholar', 'Professional academic setting', 'academic', 'blazer', 'charcoal', 'front_view', 'headshot', false, 'professional', 8),
  ('Studio Portrait', 'Clean studio professional backdrop', 'studio', 'dress_shirt', 'white', 'front_view', 'headshot', false, 'professional', 9),
  ('Minimalist Modern', 'Sleek minimalist aesthetic', 'minimalist', 'business_casual', 'gray', 'front_view', 'headshot', false, 'professional', 10)
ON CONFLICT DO NOTHING;

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_presets_updated_at
  BEFORE UPDATE ON user_configuration_presets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();