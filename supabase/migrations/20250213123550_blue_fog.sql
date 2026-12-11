/*
  # Update dimension names in barem tables

  1. Changes
    - Update dimension names in all barem tables to match Catalan names
*/

-- Update dimension names in barem_general
UPDATE barem_general 
SET dimension = 'Benestar Emocional'
WHERE dimension = 'Bienestar Emocional';

UPDATE barem_general 
SET dimension = 'Relacions Interpersonals'
WHERE dimension = 'Relaciones Interpersonales';

UPDATE barem_general 
SET dimension = 'Benestar Material'
WHERE dimension = 'Bienestar Material';

UPDATE barem_general 
SET dimension = 'Desenvolupament Personal'
WHERE dimension = 'Desarrollo Personal';

UPDATE barem_general 
SET dimension = 'Benestar Físic'
WHERE dimension = 'Bienestar Físico';

UPDATE barem_general 
SET dimension = 'Autodeterminació'
WHERE dimension = 'Autodeterminación';

UPDATE barem_general 
SET dimension = 'Inclusió Social'
WHERE dimension = 'Inclusión Social';

UPDATE barem_general 
SET dimension = 'Drets'
WHERE dimension = 'Derechos';

-- Update dimension names in barem_gent_gran
UPDATE barem_gent_gran 
SET dimension = 'Benestar Emocional'
WHERE dimension = 'Bienestar Emocional';

UPDATE barem_gent_gran 
SET dimension = 'Relacions Interpersonals'
WHERE dimension = 'Relaciones Interpersonales';

UPDATE barem_gent_gran 
SET dimension = 'Benestar Material'
WHERE dimension = 'Bienestar Material';

UPDATE barem_gent_gran 
SET dimension = 'Desenvolupament Personal'
WHERE dimension = 'Desarrollo Personal';

UPDATE barem_gent_gran 
SET dimension = 'Benestar Físic'
WHERE dimension = 'Bienestar Físico';

UPDATE barem_gent_gran 
SET dimension = 'Autodeterminació'
WHERE dimension = 'Autodeterminación';

UPDATE barem_gent_gran 
SET dimension = 'Inclusió Social'
WHERE dimension = 'Inclusión Social';

UPDATE barem_gent_gran 
SET dimension = 'Drets'
WHERE dimension = 'Derechos';

-- Update dimension names in barem_discapacitat_intellectual
UPDATE barem_discapacitat_intellectual 
SET dimension = 'Benestar Emocional'
WHERE dimension = 'Bienestar Emocional';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Relacions Interpersonals'
WHERE dimension = 'Relaciones Interpersonales';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Benestar Material'
WHERE dimension = 'Bienestar Material';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Desenvolupament Personal'
WHERE dimension = 'Desarrollo Personal';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Benestar Físic'
WHERE dimension = 'Bienestar Físico';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Autodeterminació'
WHERE dimension = 'Autodeterminación';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Inclusió Social'
WHERE dimension = 'Inclusión Social';

UPDATE barem_discapacitat_intellectual 
SET dimension = 'Drets'
WHERE dimension = 'Derechos';

-- Update dimension names in barem_altres_collectius
UPDATE barem_altres_collectius 
SET dimension = 'Benestar Emocional'
WHERE dimension = 'Bienestar Emocional';

UPDATE barem_altres_collectius 
SET dimension = 'Relacions Interpersonals'
WHERE dimension = 'Relaciones Interpersonales';

UPDATE barem_altres_collectius 
SET dimension = 'Benestar Material'
WHERE dimension = 'Bienestar Material';

UPDATE barem_altres_collectius 
SET dimension = 'Desenvolupament Personal'
WHERE dimension = 'Desarrollo Personal';

UPDATE barem_altres_collectius 
SET dimension = 'Benestar Físic'
WHERE dimension = 'Bienestar Físico';

UPDATE barem_altres_collectius 
SET dimension = 'Autodeterminació'
WHERE dimension = 'Autodeterminación';

UPDATE barem_altres_collectius 
SET dimension = 'Inclusió Social'
WHERE dimension = 'Inclusión Social';

UPDATE barem_altres_collectius 
SET dimension = 'Drets'
WHERE dimension = 'Derechos';