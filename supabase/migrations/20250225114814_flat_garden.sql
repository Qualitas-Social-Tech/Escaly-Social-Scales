/*
  # Add scale relation to assessments

  1. Changes
    - Add scale_id column to assessments table
    - Add foreign key constraint to scales table
    - Add index for better performance
*/

-- Add scale_id column to assessments table
ALTER TABLE assessments 
ADD COLUMN scale_id uuid REFERENCES scales(id);

-- Create index for better query performance
CREATE INDEX assessments_scale_id_idx 
  ON assessments(scale_id);

-- Update existing assessments to use GENCAT scale
UPDATE assessments 
SET scale_id = (
  SELECT id 
  FROM scales 
  WHERE code = 'gencat' 
  LIMIT 1
);