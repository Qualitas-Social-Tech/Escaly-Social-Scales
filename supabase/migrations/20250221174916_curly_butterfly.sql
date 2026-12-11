-- Drop existing objects in correct order
DO $$ 
DECLARE
  table_exists BOOLEAN;
BEGIN
  -- Check if any of the tables exist
  SELECT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = ANY(ARRAY['subscription_features', 'subscriptions', 'plans'])
  ) INTO table_exists;

  -- Only perform drops if tables exist
  IF table_exists THEN
    -- Drop tables (this will cascade to policies)
    DROP TABLE IF EXISTS subscription_features;
    DROP TABLE IF EXISTS subscriptions;
    DROP TABLE IF EXISTS plans;
  END IF;
END $$;

-- Create plans table
CREATE TABLE plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_product_id text NOT NULL,
  stripe_price_id text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  interval text NOT NULL CHECK (interval IN ('month', 'year')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read access to plans"
  ON plans
  FOR SELECT
  TO authenticated
  USING (true);

-- Create subscriptions table
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  plan_id uuid REFERENCES plans NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_customer_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('trialing', 'active', 'canceled', 'incomplete', 'incomplete_expired', 'past_due', 'unpaid')),
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  cancel_at_period_end boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own subscriptions"
  ON subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create subscription_features table
CREATE TABLE subscription_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid REFERENCES plans NOT NULL,
  feature text NOT NULL,
  feature_limit integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(plan_id, feature)
);

ALTER TABLE subscription_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated read access to subscription features"
  ON subscription_features
  FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX plans_stripe_price_id_idx ON plans(stripe_price_id);
CREATE INDEX subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX subscriptions_plan_id_idx ON subscriptions(plan_id);
CREATE INDEX subscription_features_plan_id_idx ON subscription_features(plan_id);

-- Insert initial plans
INSERT INTO plans (stripe_product_id, stripe_price_id, name, description, price, interval) VALUES
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_basic_monthly', 'Bàsic', 'Per a professionals independents', 29, 'month'),
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_professional_monthly', 'Professional', 'Per a petites organitzacions', 79, 'month'),
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_enterprise_monthly', 'Enterprise', 'Per a grans organitzacions', 199, 'month');

-- Insert feature limits
INSERT INTO subscription_features (plan_id, feature, feature_limit) VALUES
  ((SELECT id FROM plans WHERE name = 'Bàsic'), 'max_beneficiaries', 20),
  ((SELECT id FROM plans WHERE name = 'Bàsic'), 'max_scales', 1),
  ((SELECT id FROM plans WHERE name = 'Bàsic'), 'export_pdf', 1),
  ((SELECT id FROM plans WHERE name = 'Professional'), 'max_beneficiaries', 100),
  ((SELECT id FROM plans WHERE name = 'Professional'), 'max_scales', 999999),
  ((SELECT id FROM plans WHERE name = 'Professional'), 'export_pdf', 1),
  ((SELECT id FROM plans WHERE name = 'Professional'), 'export_excel', 1),
  ((SELECT id FROM plans WHERE name = 'Professional'), 'api_access', 1),
  ((SELECT id FROM plans WHERE name = 'Enterprise'), 'max_beneficiaries', 999999),
  ((SELECT id FROM plans WHERE name = 'Enterprise'), 'max_scales', 999999),
  ((SELECT id FROM plans WHERE name = 'Enterprise'), 'export_pdf', 1),
  ((SELECT id FROM plans WHERE name = 'Enterprise'), 'export_excel', 1),
  ((SELECT id FROM plans WHERE name = 'Enterprise'), 'api_access', 1);