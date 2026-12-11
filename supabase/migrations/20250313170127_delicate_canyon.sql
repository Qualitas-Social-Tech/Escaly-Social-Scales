/*
  # Update dimension names to use translation keys
  
  1. Changes
    - Update dimension names in scale_dimensions table to use translation keys
    - Update dimension names in all barem tables to use translation keys
    - Ensures consistency across all tables
    
  2. Notes
    - Uses consistent key format: dimensions.[key]
    - Maintains existing data relationships
    - Safe update that preserves all data
    - Translation keys match existing translations in the i18n system
*/

-- First, update scale_dimensions table
UPDATE scale_dimensions 
SET name = 'dimensions.emotional'
WHERE code = 'emotional';

UPDATE scale_dimensions 
SET name = 'dimensions.relationships'
WHERE code = 'relationships';

UPDATE scale_dimensions 
SET name = 'dimensions.material'
WHERE code = 'material';

UPDATE scale_dimensions 
SET name = 'dimensions.development'
WHERE code = 'development';

UPDATE scale_dimensions 
SET name = 'dimensions.physical'
WHERE code = 'physical';

UPDATE scale_dimensions 
SET name = 'dimensions.self_determination'
WHERE code = 'self_determination';

UPDATE scale_dimensions 
SET name = 'dimensions.social'
WHERE code = 'social';

UPDATE scale_dimensions 
SET name = 'dimensions.rights'
WHERE code = 'rights';

-- Update barem_general table
UPDATE barem_general 
SET dimension = 'dimensions.emotional'
WHERE dimension = 'Benestar Emocional';

UPDATE barem_general 
SET dimension = 'dimensions.relationships'
WHERE dimension = 'Relacions Interpersonals';

UPDATE barem_general 
SET dimension = 'dimensions.material'
WHERE dimension = 'Benestar Material';

UPDATE barem_general 
SET dimension = 'dimensions.development'
WHERE dimension = 'Desenvolupament Personal';

UPDATE barem_general 
SET dimension = 'dimensions.physical'
WHERE dimension = 'Benestar Físic';

UPDATE barem_general 
SET dimension = 'dimensions.self_determination'
WHERE dimension = 'Autodeterminació';

UPDATE barem_general 
SET dimension = 'dimensions.social'
WHERE dimension = 'Inclusió Social';

UPDATE barem_general 
SET dimension = 'dimensions.rights'
WHERE dimension = 'Drets';

-- Update barem_gent_gran table
UPDATE barem_gent_gran 
SET dimension = 'dimensions.emotional'
WHERE dimension = 'Benestar Emocional';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.relationships'
WHERE dimension = 'Relacions Interpersonals';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.material'
WHERE dimension = 'Benestar Material';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.development'
WHERE dimension = 'Desenvolupament Personal';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.physical'
WHERE dimension = 'Benestar Físic';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.self_determination'
WHERE dimension = 'Autodeterminació';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.social'
WHERE dimension = 'Inclusió Social';

UPDATE barem_gent_gran 
SET dimension = 'dimensions.rights'
WHERE dimension = 'Drets';

-- Update barem_discapacitat_intellectual table
UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.emotional'
WHERE dimension = 'Benestar Emocional';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.relationships'
WHERE dimension = 'Relacions Interpersonals';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.material'
WHERE dimension = 'Benestar Material';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.development'
WHERE dimension = 'Desenvolupament Personal';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.physical'
WHERE dimension = 'Benestar Físic';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.self_determination'
WHERE dimension = 'Autodeterminació';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.social'
WHERE dimension = 'Inclusió Social';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'dimensions.rights'
WHERE dimension = 'Drets';

-- Update barem_altres_collectius table
UPDATE barem_altres_collectius 
SET dimension = 'dimensions.emotional'
WHERE dimension = 'Benestar Emocional';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.relationships'
WHERE dimension = 'Relacions Interpersonals';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.material'
WHERE dimension = 'Benestar Material';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.development'
WHERE dimension = 'Desenvolupament Personal';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.physical'
WHERE dimension = 'Benestar Físic';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.self_determination'
WHERE dimension = 'Autodeterminació';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.social'
WHERE dimension = 'Inclusió Social';

UPDATE barem_altres_collectius 
SET dimension = 'dimensions.rights'
WHERE dimension = 'Drets';