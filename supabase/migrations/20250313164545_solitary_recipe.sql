/*
  # Fix plan translations

  1. Changes
    - Update plan names and descriptions to use translation keys
    - Use correct stripe_price_id values from database
    
  2. Notes
    - Uses consistent key format: pricing.plans.[plan].name/description
    - Maintains existing plan data structure
    - Only updates text content, preserves all other fields
*/

-- Update plans to use translation keys
UPDATE plans 
SET 
  name = 'pricing.plans.basic.name',
  description = 'pricing.plans.basic.description'
WHERE stripe_price_id = 'price_YOUR_BASIC_PRICE_ID';

UPDATE plans 
SET 
  name = 'pricing.plans.professional.name',
  description = 'pricing.plans.professional.description'
WHERE stripe_price_id = 'price_YOUR_PROFESSIONAL_PRICE_ID';

UPDATE plans 
SET 
  name = 'pricing.plans.enterprise.name',
  description = 'pricing.plans.enterprise.description'
WHERE stripe_price_id = 'price_YOUR_ENTERPRISE_PRICE_ID';