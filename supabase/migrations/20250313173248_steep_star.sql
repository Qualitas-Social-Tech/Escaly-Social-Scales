/*
  # Fix barem type mapping

  1. Changes
    - Revert barem_type values in assessments table to use database values
    - Update check constraint to use database values
    - This ensures compatibility with existing database queries and translations
*/

-- First, temporarily disable the check constraint
ALTER TABLE assessments 
DROP CONSTRAINT IF EXISTS assessments_barem_type_check;

-- Update values back to database values
UPDATE assessments 
SET barem_type = 'general'
WHERE barem_type = 'assessment.results.barem.general';

UPDATE assessments 
SET barem_type = 'gent_gran'
WHERE barem_type = 'assessment.results.barem.elderly';

UPDATE assessments 
SET barem_type = 'discapacitat_intellectual'
WHERE barem_type = 'assessment.results.barem.intellectual';

UPDATE assessments 
SET barem_type = 'altres_collectius'
WHERE barem_type = 'assessment.results.barem.others';

-- Add check constraint with database values
ALTER TABLE assessments 
ADD CONSTRAINT assessments_barem_type_check 
CHECK (barem_type IN (
  'general',
  'gent_gran',
  'discapacitat_intellectual',
  'altres_collectius'
));