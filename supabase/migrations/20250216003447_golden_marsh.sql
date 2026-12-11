/*
  # Fix table permissions for quality_of_life_index

  1. Changes
    - Update RLS policy for quality_of_life_index to allow authenticated users to read data
    - Remove public access policy

  2. Security
    - Restrict access to authenticated users only
    - Remove unnecessary public access
*/

-- Drop existing public policy
DROP POLICY IF EXISTS "Allow public read access to quality_of_life_index" ON quality_of_life_index;

-- Create new policy for authenticated users
CREATE POLICY "Allow authenticated read access to quality_of_life_index"
  ON quality_of_life_index
  FOR SELECT
  TO authenticated
  USING (true);