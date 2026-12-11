-- Add service field to beneficiaries table with allowed values and a comment
ALTER TABLE beneficiaries
ADD COLUMN service text
CHECK (
  service IS NULL OR
  service IN (
    'residential_service',
    'day_centre',
    'home_care',
    'supported_employment',
    'occupational_centre',
    'supported_living',
    'independent_living',
    'csma',
    'cas',
    'day_hospital',
    'act',
    'esme',
    'crps',
    'social_club',
    'pre_labor_service',
    'insertion_service',
    'supervised_home',
    'mental_health_residence',
    'independent_life_program'
  )
);

COMMENT ON COLUMN beneficiaries.service IS 'Service received by the beneficiary (see UI for allowed values)'; 