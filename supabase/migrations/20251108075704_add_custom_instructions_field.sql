/*
  # Add Custom Instructions Field

  1. Changes
    - Add `custom_instructions` column to `headshot_generations` table
    - Add `custom_instructions` column to `user_configuration_presets` table
    - Add `custom_instructions` column to `configuration_templates` table
    
  2. Notes
    - This allows users to add custom text instructions for their headshot generation
    - The field is optional (nullable) and stored as text
    - Examples: "Add glasses", "Smile warmly", "Professional but approachable"
*/

-- Add custom_instructions to headshot_generations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'headshot_generations' AND column_name = 'custom_instructions'
  ) THEN
    ALTER TABLE headshot_generations ADD COLUMN custom_instructions text;
  END IF;
END $$;

-- Add custom_instructions to user_configuration_presets
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_configuration_presets' AND column_name = 'custom_instructions'
  ) THEN
    ALTER TABLE user_configuration_presets ADD COLUMN custom_instructions text;
  END IF;
END $$;

-- Add custom_instructions to configuration_templates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'configuration_templates' AND column_name = 'custom_instructions'
  ) THEN
    ALTER TABLE configuration_templates ADD COLUMN custom_instructions text;
  END IF;
END $$;