-- Drop existing public policies
DROP POLICY IF EXISTS "Allow public read access to barem_general" ON barem_general;
DROP POLICY IF EXISTS "Allow public read access to barem_gent_gran" ON barem_gent_gran;
DROP POLICY IF EXISTS "Allow public read access to barem_discapacitat_intellectual" ON barem_discapacitat_intellectual;
DROP POLICY IF EXISTS "Allow public read access to barem_altres_collectius" ON barem_altres_collectius;

-- Create new policies for authenticated users
CREATE POLICY "Allow authenticated read access to barem_general"
  ON barem_general
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to barem_gent_gran"
  ON barem_gent_gran
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to barem_discapacitat_intellectual"
  ON barem_discapacitat_intellectual
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to barem_altres_collectius"
  ON barem_altres_collectius
  FOR SELECT
  TO authenticated
  USING (true);