/*
  # Update barem_type to use translation keys
  
  1. Changes
    - Update barem_type values in assessments table to use translation keys
    - Update check constraint to enforce valid translation keys
    - Maintain data integrity during migration
    
  2. Notes
    - Translation keys match those in the i18n system
    - Preserves existing relationships and constraints
*/

-- First, temporarily disable the check constraint
ALTER TABLE assessments 
DROP CONSTRAINT IF EXISTS assessments_barem_type_check;

-- Update existing values to use translation keys
UPDATE assessments 
SET barem_type = 'assessment.results.barem.general'
WHERE barem_type = 'general';

UPDATE assessments 
SET barem_type = 'assessment.results.barem.elderly'
WHERE barem_type = 'gent_gran';

UPDATE assessments 
SET barem_type = 'assessment.results.barem.intellectual'
WHERE barem_type = 'discapacitat_intellectual';

UPDATE assessments 
SET barem_type = 'assessment.results.barem.others'
WHERE barem_type = 'altres_collectius';

-- Add new check constraint with translation keys
ALTER TABLE assessments 
ADD CONSTRAINT assessments_barem_type_check 
CHECK (barem_type IN (
  'assessment.results.barem.general',
  'assessment.results.barem.elderly',
  'assessment.results.barem.intellectual',
  'assessment.results.barem.others'
));