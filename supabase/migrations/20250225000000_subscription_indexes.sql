-- Add indexes for subscription queries
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions (status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_period_end ON subscriptions (current_period_end);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status_period ON subscriptions (status, current_period_end);

-- Add function to automatically update expired subscriptions
CREATE OR REPLACE FUNCTION update_expired_subscriptions()
RETURNS void AS $$
BEGIN
  -- Update subscriptions that have expired or are canceled and past their end date
  UPDATE subscriptions
  SET status = 'canceled'
  WHERE status = 'active'
  AND (
    current_period_end < CURRENT_TIMESTAMP
    OR (cancel_at_period_end = true AND current_period_end < CURRENT_TIMESTAMP)
  );
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to run every hour
SELECT cron.schedule(
  'update-expired-subscriptions',  -- job name
  '0 * * * *',                    -- every hour
  'SELECT update_expired_subscriptions();'
); 