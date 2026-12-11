/*
  # Add translation support for questions
  
  1. Changes
    - Update scale_questions table to use translation keys
    - Convert existing questions to use translation keys
    - Maintain data integrity during migration
    
  2. Notes
    - Uses consistent key format: assessment.questions.[dimension].[number]
    - Preserves existing relationships and constraints
    - Maintains question order and numbering
*/

-- First, update all questions to use translation keys
UPDATE scale_questions 
SET text = 'assessment.questions.emotional.1'
WHERE question_number = 1 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.2'
WHERE question_number = 2 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.3'
WHERE question_number = 3 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.4'
WHERE question_number = 4 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.5'
WHERE question_number = 5 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.6'
WHERE question_number = 6 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.7'
WHERE question_number = 7 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

UPDATE scale_questions 
SET text = 'assessment.questions.emotional.8'
WHERE question_number = 8 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'emotional'
);

-- Relationships dimension
UPDATE scale_questions 
SET text = 'assessment.questions.relationships.9'
WHERE question_number = 9 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.10'
WHERE question_number = 10 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.11'
WHERE question_number = 11 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.12'
WHERE question_number = 12 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.13'
WHERE question_number = 13 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.14'
WHERE question_number = 14 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.15'
WHERE question_number = 15 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.16'
WHERE question_number = 16 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.17'
WHERE question_number = 17 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

UPDATE scale_questions 
SET text = 'assessment.questions.relationships.18'
WHERE question_number = 18 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'relationships'
);

-- Material wellbeing dimension
UPDATE scale_questions 
SET text = 'assessment.questions.material.19'
WHERE question_number = 19 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.20'
WHERE question_number = 20 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.21'
WHERE question_number = 21 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.22'
WHERE question_number = 22 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.23'
WHERE question_number = 23 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.24'
WHERE question_number = 24 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.25'
WHERE question_number = 25 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

UPDATE scale_questions 
SET text = 'assessment.questions.material.26'
WHERE question_number = 26 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'material'
);

-- Personal development dimension
UPDATE scale_questions 
SET text = 'assessment.questions.development.27'
WHERE question_number = 27 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.28'
WHERE question_number = 28 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.29'
WHERE question_number = 29 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.30'
WHERE question_number = 30 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.31'
WHERE question_number = 31 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.32'
WHERE question_number = 32 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.33'
WHERE question_number = 33 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

UPDATE scale_questions 
SET text = 'assessment.questions.development.34'
WHERE question_number = 34 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'development'
);

-- Physical wellbeing dimension
UPDATE scale_questions 
SET text = 'assessment.questions.physical.35'
WHERE question_number = 35 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.36'
WHERE question_number = 36 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.37'
WHERE question_number = 37 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.38'
WHERE question_number = 38 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.39'
WHERE question_number = 39 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.40'
WHERE question_number = 40 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.41'
WHERE question_number = 41 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

UPDATE scale_questions 
SET text = 'assessment.questions.physical.42'
WHERE question_number = 42 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'physical'
);

-- Self-determination dimension
UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.43'
WHERE question_number = 43 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.44'
WHERE question_number = 44 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.45'
WHERE question_number = 45 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.46'
WHERE question_number = 46 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.47'
WHERE question_number = 47 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.48'
WHERE question_number = 48 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.49'
WHERE question_number = 49 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.50'
WHERE question_number = 50 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

UPDATE scale_questions 
SET text = 'assessment.questions.self_determination.51'
WHERE question_number = 51 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'self_determination'
);

-- Social inclusion dimension
UPDATE scale_questions 
SET text = 'assessment.questions.social.52'
WHERE question_number = 52 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.53'
WHERE question_number = 53 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.54'
WHERE question_number = 54 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.55'
WHERE question_number = 55 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.56'
WHERE question_number = 56 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.57'
WHERE question_number = 57 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.58'
WHERE question_number = 58 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

UPDATE scale_questions 
SET text = 'assessment.questions.social.59'
WHERE question_number = 59 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'social'
);

-- Rights dimension
UPDATE scale_questions 
SET text = 'assessment.questions.rights.60'
WHERE question_number = 60 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.61'
WHERE question_number = 61 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.62'
WHERE question_number = 62 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.63'
WHERE question_number = 63 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.64'
WHERE question_number = 64 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.65'
WHERE question_number = 65 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.66'
WHERE question_number = 66 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.67'
WHERE question_number = 67 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.68'
WHERE question_number = 68 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);

UPDATE scale_questions 
SET text = 'assessment.questions.rights.69'
WHERE question_number = 69 AND dimension_id = (
  SELECT id FROM scale_dimensions WHERE code = 'rights'
);