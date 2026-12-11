/*
  # Add unique constraint to assessment_scores table

  1. Changes
    - Add unique constraint on (assessment_id, dimension) columns
    - This ensures we can use ON CONFLICT in upsert operations
    - Prevents duplicate scores for the same dimension in an assessment

  2. Notes
    - Required for proper upsert functionality in the assessment form
    - Maintains data integrity by preventing duplicate scores
*/

-- Add unique constraint to assessment_scores
ALTER TABLE assessment_scores
ADD CONSTRAINT assessment_scores_assessment_id_dimension_key 
UNIQUE (assessment_id, dimension);

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS assessment_scores_assessment_id_dimension_idx 
ON assessment_scores(assessment_id, dimension);