-- Drop existing policy
DROP POLICY IF EXISTS "Allow public read access to scales" ON scales;

-- Create correct policy for authenticated users
CREATE POLICY "Allow authenticated read access to scales"
  ON scales
  FOR SELECT
  TO authenticated
  USING (true);