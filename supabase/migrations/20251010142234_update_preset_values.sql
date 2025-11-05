/*
  # Update Preset Values for Headshot Generations

  This migration updates the preset check constraint to include all new preset options.

  ## Changes
  
  1. Drop existing check constraint on `preset` column
  2. Add new check constraint with expanded preset values:
     - office (existing)
     - outdoor (existing)
     - black_white (existing)
     - studio (new)
     - natural_light (new)
     - minimalist (new)
     - corporate (new)
     - creative (new)
     - startup_casual (new)
     - academic (new)
     - executive (new)
     - modern (new)

  ## Notes
  
  - Total of 12 preset options organized into Professional, Creative, and Academic categories
  - Backward compatible with existing data
*/

-- Drop the old check constraint
ALTER TABLE headshot_generations 
DROP CONSTRAINT IF EXISTS headshot_generations_preset_check;

-- Add new check constraint with all preset values
ALTER TABLE headshot_generations 
ADD CONSTRAINT headshot_generations_preset_check 
CHECK (preset IN (
  'office', 
  'outdoor', 
  'black_white', 
  'studio', 
  'natural_light', 
  'minimalist', 
  'corporate', 
  'creative', 
  'startup_casual', 
  'academic', 
  'executive', 
  'modern'
));