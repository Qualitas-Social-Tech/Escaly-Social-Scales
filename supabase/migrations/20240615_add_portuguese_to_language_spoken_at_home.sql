/*
  # Add 'portuguese' as a valid value for language_spoken_at_home in beneficiaries table
*/

ALTER TABLE beneficiaries 
DROP CONSTRAINT IF EXISTS beneficiaries_language_spoken_at_home_check;

ALTER TABLE beneficiaries 
ADD CONSTRAINT beneficiaries_language_spoken_at_home_check 
CHECK (
  language_spoken_at_home IS NULL OR 
  language_spoken_at_home IN ('castellano', 'catala', 'english', 'italian', 'japanese', 'portuguese', 'other')
); 