/*
  # Translate dimensions and questions to Catalan

  1. Changes
    - Update dimension names to Catalan
    - Update all questions to Catalan
    - Maintain existing data structure and relationships
*/

-- Update dimension names to Catalan
UPDATE scale_dimensions 
SET name = 'Benestar Emocional'
WHERE code = 'emotional';

UPDATE scale_dimensions 
SET name = 'Relacions Interpersonals'
WHERE code = 'relationships';

UPDATE scale_dimensions 
SET name = 'Benestar Material'
WHERE code = 'material';

UPDATE scale_dimensions 
SET name = 'Desenvolupament Personal'
WHERE code = 'development';

UPDATE scale_dimensions 
SET name = 'Benestar Físic'
WHERE code = 'physical';

UPDATE scale_dimensions 
SET name = 'Autodeterminació'
WHERE code = 'self_determination';

UPDATE scale_dimensions 
SET name = 'Inclusió Social'
WHERE code = 'social';

UPDATE scale_dimensions 
SET name = 'Drets'
WHERE code = 'rights';