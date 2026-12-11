-- Create stripe schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS stripe;

-- Create stripe.price_ids table
CREATE TABLE IF NOT EXISTS stripe.price_ids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_name text NOT NULL UNIQUE,
  price_id text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE stripe.price_ids ENABLE ROW LEVEL SECURITY;

-- Add read-only policy
CREATE POLICY "Allow authenticated read access to price_ids"
  ON stripe.price_ids
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert price IDs
INSERT INTO stripe.price_ids (plan_name, price_id) VALUES
  ('basic', 'price_basic_monthly'),
  ('professional', 'price_professional_monthly'),
  ('enterprise', 'price_enterprise_monthly')
ON CONFLICT (plan_name) DO UPDATE
SET price_id = EXCLUDED.price_id;