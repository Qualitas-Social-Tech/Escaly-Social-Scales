-- Drop existing policies
DROP POLICY IF EXISTS "Allow public read access to scale_dimensions" ON scale_dimensions;
DROP POLICY IF EXISTS "Allow public read access to scale_questions" ON scale_questions;

-- Create correct policies for authenticated users
CREATE POLICY "Allow authenticated read access to scale_dimensions"
  ON scale_dimensions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to scale_questions"
  ON scale_questions
  FOR SELECT
  TO authenticated
  USING (true);