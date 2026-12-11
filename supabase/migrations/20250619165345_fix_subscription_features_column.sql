-- Fix subscription_features table column name inconsistency
-- Ensure subscription_features table uses feature_limit column consistently
DO $$ 
BEGIN
  -- Check if limitmax column exists and rename it to feature_limit
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'subscription_features' 
    AND column_name = 'limitmax'
  ) THEN
    ALTER TABLE subscription_features RENAME COLUMN limitmax TO feature_limit;
    RAISE NOTICE 'Renamed limitmax column to feature_limit in subscription_features table';
  END IF;

  -- Ensure feature_limit column exists (in case table was created without it)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'subscription_features' 
    AND column_name = 'feature_limit'
  ) THEN
    ALTER TABLE subscription_features ADD COLUMN feature_limit integer NOT NULL DEFAULT 0;
    RAISE NOTICE 'Added feature_limit column to subscription_features table';
  END IF;
END $$;

-- Verify and show current schema
DO $$
DECLARE
  column_info RECORD;
BEGIN
  RAISE NOTICE 'Current subscription_features table schema:';
  FOR column_info IN 
    SELECT 
      column_name, 
      data_type, 
      is_nullable,
      column_default
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'subscription_features'
    ORDER BY ordinal_position
  LOOP
    RAISE NOTICE 'Column: %, Type: %, Nullable: %, Default: %', 
      column_info.column_name, 
      column_info.data_type, 
      column_info.is_nullable,
      column_info.column_default;
  END LOOP;
END $$; 