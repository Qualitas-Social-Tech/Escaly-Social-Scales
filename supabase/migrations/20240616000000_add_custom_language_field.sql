/*
  # Add custom_language field to beneficiaries table

  1. Changes
    - Add custom_language field to beneficiaries table
    - Field is optional (nullable)
    - No default value is set
    - Only allow custom_language to be set when language_spoken_at_home is 'other'
*/

ALTER TABLE beneficiaries 
ADD COLUMN custom_language text;

-- Add a check constraint to ensure custom_language is only set when language_spoken_at_home is 'other'
ALTER TABLE beneficiaries 
ADD CONSTRAINT beneficiaries_custom_language_check
CHECK (
  (language_spoken_at_home = 'other' AND custom_language IS NOT NULL) OR
  (language_spoken_at_home != 'other' AND custom_language IS NULL) OR
  (language_spoken_at_home IS NULL AND custom_language IS NULL)
);

COMMENT ON COLUMN beneficiaries.custom_language IS 'Custom language specified when language_spoken_at_home is other'; 