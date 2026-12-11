/*
  # Create Test table

  1. New Tables
    - `test`
      - `id` (uuid, primary key)
      - `camp1` (text)
      - `camp2` (text)
  2. Security
    - Enable RLS on `test` table
    - Add policy for authenticated users to read data
*/

-- Create test table
CREATE TABLE test (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  camp1 text,
  camp2 text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE test ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users
CREATE POLICY "Allow authenticated read access to test"
  ON test
  FOR SELECT
  TO authenticated
  USING (true);