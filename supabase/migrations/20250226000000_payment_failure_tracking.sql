-- Add field to track when subscription entered past_due status
ALTER TABLE subscriptions 
ADD COLUMN past_due_since timestamptz;

-- Add index for efficient queries on past_due subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_past_due_since ON subscriptions (past_due_since) 
WHERE status = 'past_due';

-- Create a function to automatically set past_due_since when status changes to past_due
CREATE OR REPLACE FUNCTION set_past_due_since()
RETURNS TRIGGER AS $$
BEGIN
  -- If status is changing to past_due and wasn't past_due before
  IF NEW.status = 'past_due' AND (OLD.status IS NULL OR OLD.status != 'past_due') THEN
    NEW.past_due_since = CURRENT_TIMESTAMP;
  -- If status is changing from past_due to something else, clear the field
  ELSIF NEW.status != 'past_due' AND OLD.status = 'past_due' THEN
    NEW.past_due_since = NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically manage past_due_since
CREATE TRIGGER trigger_set_past_due_since
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION set_past_due_since(); 