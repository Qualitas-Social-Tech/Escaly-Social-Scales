-- First create a test user in auth.users and get their ID
WITH new_user AS (
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    role
  )
  VALUES (
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'test@example.com',
    '$2a$10$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ12345',
    NOW(),
    NOW(),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    false,
    'authenticated'
  )
  RETURNING id
)
-- Then create a subscription for this test user
INSERT INTO subscriptions (
  user_id,
  plan_id,
  stripe_subscription_id,
  stripe_customer_id,
  status,
  current_period_start,
  current_period_end
)
SELECT
  new_user.id,
  p.id,
  'sub_test_' || gen_random_uuid(),
  'cus_test_' || gen_random_uuid(),
  'active',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP + interval '1 month'
FROM new_user
CROSS JOIN (SELECT id FROM plans WHERE name = 'Bàsic' LIMIT 1) p
ON CONFLICT (user_id) DO NOTHING;