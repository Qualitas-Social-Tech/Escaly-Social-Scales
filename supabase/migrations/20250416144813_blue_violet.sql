/*
  # Update beneficiaries table to make surname nullable
  
  1. Changes
    - Make surname column nullable in beneficiaries table
    - This allows existing applications to continue working while new ones don't require surname
    
  2. Notes
    - Maintains existing data
    - Preserves existing relationships and constraints
    - Safe migration that doesn't delete any data
*/

-- Make surname column nullable
ALTER TABLE beneficiaries 
ALTER COLUMN surname DROP NOT NULL;

-- Add comment to explain the change
COMMENT ON COLUMN beneficiaries.surname IS 'Surname is now optional and may be deprecated in future versions';