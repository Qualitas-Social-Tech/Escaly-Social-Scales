/*
  # Add collective field to beneficiaries table
  
  1. Changes
    - Add collective field to beneficiaries table
    - Add check constraint to ensure valid values
    - Maintain existing data integrity
    
  2. Notes
    - Values match barem_type options in assessments table
    - Field is optional (nullable)
    - No default value is set
*/

-- Add collective field to beneficiaries table
ALTER TABLE beneficiaries 
ADD COLUMN collective text 
CHECK (
  collective IS NULL OR 
  collective IN ('general', 'gent_gran', 'discapacitat_intellectual', 'altres_collectius')
);

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS beneficiaries_collective_idx 
ON beneficiaries(collective);

COMMENT ON COLUMN beneficiaries.collective IS 'The collective group this beneficiary belongs to, matching barem types';