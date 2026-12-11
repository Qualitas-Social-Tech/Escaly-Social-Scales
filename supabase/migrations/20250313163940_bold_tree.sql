/*
  # Update plans to use translation keys
  
  1. Changes
    - Update plan names and descriptions to use translation keys
    - This enables client-side translations for plan information
    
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
WHERE stripe_price_id = 'price_basic_monthly';

UPDATE plans 
SET 
  name = 'pricing.plans.professional.name',
  description = 'pricing.plans.professional.description'
WHERE stripe_price_id = 'price_professional_monthly';

UPDATE plans 
SET 
  name = 'pricing.plans.enterprise.name',
  description = 'pricing.plans.enterprise.description'
WHERE stripe_price_id = 'price_enterprise_monthly';