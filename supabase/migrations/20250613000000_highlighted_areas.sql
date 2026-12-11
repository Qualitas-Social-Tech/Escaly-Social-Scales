/*
  # Add highlighted and improvement areas to assessments
  
  1. Changes
    - Add highlighted_areas column to assessments table (JSONB array)
    - Add improvement_areas column to assessments table (JSONB array)
    - Both store dimension codes that are highlighted or need improvement
*/

-- Add highlighted_areas and improvement_areas columns to assessments table
ALTER TABLE assessments
ADD COLUMN highlighted_areas jsonb DEFAULT '[]'::jsonb,
ADD COLUMN improvement_areas jsonb DEFAULT '[]'::jsonb;

COMMENT ON COLUMN assessments.highlighted_areas IS 'Array of dimension codes that are highlighted by the professional';
COMMENT ON COLUMN assessments.improvement_areas IS 'Array of dimension codes that need improvement according to the professional'; 