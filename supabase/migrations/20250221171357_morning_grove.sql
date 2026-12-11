-- Enable storage
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create storage buckets for scale images and recordings if they don't exist
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES 
    ('scale-images', 'scale-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif']),
    ('scale-recordings', 'scale-recordings', true, 10485760, ARRAY['audio/webm', 'audio/ogg', 'audio/wav', 'audio/mpeg'])
  ON CONFLICT (id) DO NOTHING;
END $$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete recordings" ON storage.objects;

-- Create storage policies with user_id check
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to read images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to update images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
)
WITH CHECK (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to upload recordings"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to read recordings"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to update recordings"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
)
WITH CHECK (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to delete recordings"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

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

-- Create subscription features table
CREATE TABLE subscription_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid REFERENCES plans NOT NULL,
  feature text NOT NULL,
  limitmax integer NOT NULL,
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

-- Create function to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_plans_updated_at
  BEFORE UPDATE ON plans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_features_updated_at
  BEFORE UPDATE ON subscription_features
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert initial plans with all fields
INSERT INTO plans (stripe_product_id, stripe_price_id, name, description, price, interval) VALUES
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_basic_monthly', 'Bàsic', 'Per a professionals independents', 29, 'month'),
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_professional_monthly', 'Professional', 'Per a petites organitzacions', 79, 'month'),
  ('prod_YOUR_STRIPE_PRODUCT_ID', 'price_enterprise_monthly', 'Enterprise', 'Per a grans organitzacions', 199, 'month');

-- Insert feature limits
INSERT INTO subscription_features (plan_id, feature, limitmax) VALUES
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