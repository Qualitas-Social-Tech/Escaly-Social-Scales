/*
  # Add support for multiple scales

  1. New Tables
    - `scales`
      - `id` (uuid, primary key)
      - `code` (text, unique) - Scale identifier code
      - `name` (text) - Scale name
      - `description` (text) - Scale description
      - `created_at` (timestamptz)
    
    - `scale_dimensions`
      - `id` (uuid, primary key)
      - `scale_id` (uuid, references scales)
      - `code` (text) - Dimension identifier code
      - `name` (text) - Dimension name
      - `description` (text) - Dimension description
      - `order` (integer) - Display order
      - `created_at` (timestamptz)
    
    - `scale_questions`
      - `id` (uuid, primary key)
      - `dimension_id` (uuid, references scale_dimensions)
      - `question_number` (integer) - Question number within the scale
      - `text` (text) - Question text
      - `inverted` (boolean) - Whether the scoring is inverted
      - `order` (integer) - Display order within dimension
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access
*/

-- Create scales table
CREATE TABLE IF NOT EXISTS scales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to scales"
  ON scales
  FOR SELECT
  TO public
  USING (true);

-- Create scale_dimensions table
CREATE TABLE IF NOT EXISTS scale_dimensions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id uuid REFERENCES scales(id) NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  description text,
  "order" integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(scale_id, code)
);

ALTER TABLE scale_dimensions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to scale_dimensions"
  ON scale_dimensions
  FOR SELECT
  TO public
  USING (true);

-- Create scale_questions table
CREATE TABLE IF NOT EXISTS scale_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension_id uuid REFERENCES scale_dimensions(id) NOT NULL,
  question_number integer NOT NULL,
  text text NOT NULL,
  inverted boolean DEFAULT false,
  "order" integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(dimension_id, question_number)
);

ALTER TABLE scale_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to scale_questions"
  ON scale_questions
  FOR SELECT
  TO public
  USING (true);

-- Insert GENCAT scale data
INSERT INTO scales (code, name, description)
VALUES (
  'gencat',
  'Escala GENCAT',
  'Manual d''aplicació de l''Escala GENCAT de Qualitat de vida'
) ON CONFLICT (code) DO NOTHING;

-- Insert GENCAT dimensions
WITH scale_id AS (SELECT id FROM scales WHERE code = 'gencat')
INSERT INTO scale_dimensions (scale_id, code, name, description, "order")
VALUES
  ((SELECT id FROM scale_id), 'emotional', 'Benestar Emocional', 'Avaluació del benestar emocional', 1),
  ((SELECT id FROM scale_id), 'relationships', 'Relacions Interpersonals', 'Avaluació de les relacions interpersonals', 2),
  ((SELECT id FROM scale_id), 'material', 'Benestar Material', 'Avaluació del benestar material', 3),
  ((SELECT id FROM scale_id), 'development', 'Desenvolupament Personal', 'Avaluació del desenvolupament personal', 4),
  ((SELECT id FROM scale_id), 'physical', 'Benestar Físic', 'Avaluació del benestar físic', 5),
  ((SELECT id FROM scale_id), 'self_determination', 'Autodeterminació', 'Avaluació de l''autodeterminació', 6),
  ((SELECT id FROM scale_id), 'social', 'Inclusió Social', 'Avaluació de la inclusió social', 7),
  ((SELECT id FROM scale_id), 'rights', 'Drets', 'Avaluació dels drets', 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Emotional Wellbeing
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'emotional')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 1, 'Es mostra satisfet amb la seva vida present', false, 1),
  ((SELECT id FROM dim_id), 2, 'Presenta símptomes de depressió', true, 2),
  ((SELECT id FROM dim_id), 3, 'Està alegre i de bon humor', false, 3),
  ((SELECT id FROM dim_id), 4, 'Mostra sentiments d''incapacitat o inseguretat', true, 4),
  ((SELECT id FROM dim_id), 5, 'Presenta símptomes d''ansietat', true, 5),
  ((SELECT id FROM dim_id), 6, 'Es mostra satisfet amb si mateix', false, 6),
  ((SELECT id FROM dim_id), 7, 'Té problemes de comportament', true, 7),
  ((SELECT id FROM dim_id), 8, 'Es mostra motivat a l''hora de realitzar algun tipus d''activitat', false, 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Interpersonal Relationships
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'relationships')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 9, 'Realitza activitats que li agraden amb altres persones', false, 1),
  ((SELECT id FROM dim_id), 10, 'Manté amb la seva família la relació que desitja', false, 2),
  ((SELECT id FROM dim_id), 11, 'Es queixa de la manca d''amics estables', true, 3),
  ((SELECT id FROM dim_id), 12, 'Valora negativament les seves relacions d''amistat', true, 4),
  ((SELECT id FROM dim_id), 13, 'Manifesta sentir-se infravalorat per la seva família', true, 5),
  ((SELECT id FROM dim_id), 14, 'Té dificultats per iniciar una relació de parella', true, 6),
  ((SELECT id FROM dim_id), 15, 'Manté una bona relació amb els seus companys de feina', false, 7),
  ((SELECT id FROM dim_id), 16, 'Manifesta sentir-se estimat per les persones importants per a ell', false, 8),
  ((SELECT id FROM dim_id), 17, 'La majoria de les persones amb les quals interactua tenen una condició similar a la seva', true, 9),
  ((SELECT id FROM dim_id), 18, 'Té una vida sexual satisfactòria', false, 10)
ON CONFLICT DO NOTHING;

-- Continue with other dimensions...
-- (I'll show you how to add the rest of the questions in the next migration file to keep this one readable)