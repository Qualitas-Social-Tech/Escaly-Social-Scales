/*
  # Rename barem tables to Catalan

  1. Changes
    - Rename barem tables to use Catalan names
    - Create new tables with Catalan names
    - Copy data from old tables to new ones
    - Drop old tables
*/

-- Create new tables with Catalan names
CREATE TABLE IF NOT EXISTS barem_gent_gran (
  LIKE barem_mayores INCLUDING ALL
);

CREATE TABLE IF NOT EXISTS barem_discapacitat_intellectual (
  LIKE barem_discapacidad_intelectual INCLUDING ALL
);

CREATE TABLE IF NOT EXISTS barem_altres_collectius (
  LIKE barem_otros_colectivos INCLUDING ALL
);

-- Copy data from old tables to new ones
INSERT INTO barem_gent_gran
SELECT * FROM barem_mayores;

INSERT INTO barem_discapacitat_intellectual
SELECT * FROM barem_discapacidad_intelectual;

INSERT INTO barem_altres_collectius
SELECT * FROM barem_otros_colectivos;

-- Drop old tables
DROP TABLE barem_mayores;
DROP TABLE barem_discapacidad_intelectual;
DROP TABLE barem_otros_colectivos;

-- Update RLS policies for new tables
ALTER TABLE barem_gent_gran ENABLE ROW LEVEL SECURITY;
ALTER TABLE barem_discapacitat_intellectual ENABLE ROW LEVEL SECURITY;
ALTER TABLE barem_altres_collectius ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to barem_gent_gran"
  ON barem_gent_gran
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public read access to barem_discapacitat_intellectual"
  ON barem_discapacitat_intellectual
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public read access to barem_altres_collectius"
  ON barem_altres_collectius
  FOR SELECT
  TO public
  USING (true);