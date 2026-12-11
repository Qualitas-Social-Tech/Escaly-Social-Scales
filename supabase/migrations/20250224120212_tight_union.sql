-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "http";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- Create stripe schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS stripe;

-- Create stripe.key table to store stripe configuration
CREATE TABLE IF NOT EXISTS stripe.key (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  key text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create stripe.webhook_endpoints table
CREATE TABLE IF NOT EXISTS stripe.webhook_endpoints (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  endpoint_id text NOT NULL UNIQUE,
  url text NOT NULL,
  status text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION stripe.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_stripe_key_updated_at
  BEFORE UPDATE ON stripe.key
  FOR EACH ROW
  EXECUTE FUNCTION stripe.update_updated_at_column();

CREATE TRIGGER update_stripe_webhook_endpoints_updated_at
  BEFORE UPDATE ON stripe.webhook_endpoints
  FOR EACH ROW
  EXECUTE FUNCTION stripe.update_updated_at_column();

-- Add RLS policies
ALTER TABLE stripe.key ENABLE ROW LEVEL SECURITY;
ALTER TABLE stripe.webhook_endpoints ENABLE ROW LEVEL SECURITY;

-- Only allow authenticated users to access stripe configuration
CREATE POLICY "Allow authenticated access to stripe.key"
  ON stripe.key
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated access to stripe.webhook_endpoints"
  ON stripe.webhook_endpoints
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add comment about CORS configuration
COMMENT ON SCHEMA stripe IS 'Stripe integration schema. CORS is handled in Edge Functions.';