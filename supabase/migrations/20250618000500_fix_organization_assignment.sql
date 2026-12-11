-- Migration to fix organization_id assignment for existing records
-- This ensures all beneficiaries and assessments are properly assigned to organizations

-- Update beneficiaries with organization_id from user_profiles
UPDATE beneficiaries 
SET organization_id = (
    SELECT organization_id 
    FROM user_profiles 
    WHERE user_profiles.user_id = beneficiaries.user_id
    AND user_profiles.organization_id IS NOT NULL
)
WHERE organization_id IS NULL 
AND EXISTS (
    SELECT 1 
    FROM user_profiles 
    WHERE user_profiles.user_id = beneficiaries.user_id 
    AND user_profiles.organization_id IS NOT NULL
);

-- Update assessments with organization_id from user_profiles
UPDATE assessments 
SET organization_id = (
    SELECT organization_id 
    FROM user_profiles 
    WHERE user_profiles.user_id = assessments.user_id
    AND user_profiles.organization_id IS NOT NULL
)
WHERE organization_id IS NULL 
AND EXISTS (
    SELECT 1 
    FROM user_profiles 
    WHERE user_profiles.user_id = assessments.user_id 
    AND user_profiles.organization_id IS NOT NULL
);

-- Alternative approach: update assessments with organization_id from beneficiaries
UPDATE assessments 
SET organization_id = (
    SELECT organization_id 
    FROM beneficiaries 
    WHERE beneficiaries.id = assessments.beneficiary_id
    AND beneficiaries.organization_id IS NOT NULL
)
WHERE organization_id IS NULL 
AND EXISTS (
    SELECT 1 
    FROM beneficiaries 
    WHERE beneficiaries.id = assessments.beneficiary_id 
    AND beneficiaries.organization_id IS NOT NULL
); 