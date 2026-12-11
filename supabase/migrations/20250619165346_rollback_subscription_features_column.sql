-- ROLLBACK MIGRATION: Only use this if you need to revert the column rename
-- This will rename feature_limit back to limitmax
-- ⚠️ DO NOT APPLY THIS UNLESS YOU NEED TO ROLLBACK ⚠️

-- Uncomment the following lines if you need to rollback:
/*
DO $$ 
BEGIN
  -- Check if feature_limit column exists and rename it back to limitmax
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'subscription_features' 
    AND column_name = 'feature_limit'
  ) THEN
    ALTER TABLE subscription_features RENAME COLUMN feature_limit TO limitmax;
    RAISE NOTICE 'Rolled back: Renamed feature_limit column back to limitmax in subscription_features table';
  END IF;
END $$;
*/

-- This migration is commented out by default
-- Only uncomment and apply if you need to rollback the changes
SELECT 'Rollback migration ready but not applied - uncomment the code above to rollback' as status; 