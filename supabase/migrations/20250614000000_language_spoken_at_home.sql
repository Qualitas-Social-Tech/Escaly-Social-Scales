/*
  # Add language_spoken_at_home field to beneficiaries table

  1. Changes
    - Add language_spoken_at_home field to beneficiaries table
    - Add check constraint to ensure valid values
    - Field is optional (nullable)
    - No default value is set
*/

ALTER TABLE beneficiaries 
ADD COLUMN language_spoken_at_home text 
CHECK (
  language_spoken_at_home IS NULL OR 
  language_spoken_at_home IN ('castellano', 'catala', 'english', 'italian', 'chinese', 'other')
);

COMMENT ON COLUMN beneficiaries.language_spoken_at_home IS 'Language spoken at home by the beneficiary'; 