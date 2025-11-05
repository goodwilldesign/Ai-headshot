/*
  # Add pose and framing columns to headshot_generations

  1. Changes
    - Add `pose` column to store the selected pose option (sitting, leaning, front_view, standing)
    - Add `framing` column to store the selected framing option (headshot, three_quarter)
  
  2. Details
    - Both columns are optional (nullable) text fields
    - These enhance the generation configuration options
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'headshot_generations' AND column_name = 'pose'
  ) THEN
    ALTER TABLE headshot_generations ADD COLUMN pose text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'headshot_generations' AND column_name = 'framing'
  ) THEN
    ALTER TABLE headshot_generations ADD COLUMN framing text;
  END IF;
END $$;
