/*
  # Add is_completed column to assessments table

  This migration adds a boolean column to track when an assessment has been completed.
  This will help fix the congratulations modal issue where organization members
  see the modal when viewing already-completed assessments.

  Changes:
  - Add is_completed boolean column with default false
  - All existing assessments will have is_completed = false by default
  - New completion logic will set this to true when assessment becomes complete

  Rollback:
  - To revert: ALTER TABLE assessments DROP COLUMN is_completed;
*/

-- Add is_completed column to assessments table
ALTER TABLE assessments 
ADD COLUMN is_completed boolean DEFAULT false NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN assessments.is_completed IS 'Tracks whether this assessment has been completed (all questions answered)'; 