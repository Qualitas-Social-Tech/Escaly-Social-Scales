/*
  # Fix dimension names to match barem tables

  1. Changes
    - Update dimension names in scale_dimensions table to match the names used in barem tables
    - This ensures the getBaremScores function can find the correct scores
*/

-- Update dimension names to match barem tables
UPDATE scale_dimensions 
SET name = 'Bienestar Emocional'
WHERE code = 'emotional';

UPDATE scale_dimensions 
SET name = 'Relaciones Interpersonales'
WHERE code = 'relationships';

UPDATE scale_dimensions 
SET name = 'Bienestar Material'
WHERE code = 'material';

UPDATE scale_dimensions 
SET name = 'Desarrollo Personal'
WHERE code = 'development';

UPDATE scale_dimensions 
SET name = 'Bienestar Físico'
WHERE code = 'physical';

UPDATE scale_dimensions 
SET name = 'Autodeterminación'
WHERE code = 'self_determination';

UPDATE scale_dimensions 
SET name = 'Inclusión Social'
WHERE code = 'social';

UPDATE scale_dimensions 
SET name = 'Derechos'
WHERE code = 'rights';