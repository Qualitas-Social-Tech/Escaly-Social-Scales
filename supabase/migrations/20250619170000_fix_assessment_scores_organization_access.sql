/*
  # Fix assessment_scores RLS policy for organization access

  This migration fixes the issue where ORGANIZATION_MEMBERS cannot access 
  quality of life data (assessment_scores) in the dashboard.

  Problem:
  - Current policy only allows access if user_id = auth.uid()
  - Organization members need access to scores for assessments in their organization
  - ORGANIZATION_ADMIN works because they often created the original assessments
  - Individual users (Free/Basic) should continue working as before

  Solution:
  - Update the RLS policy to support both individual users and organization members
  - Maintain backward compatibility for non-organization users
  - Allow organization members to access scores for assessments in their organization
  - Only allow ACTIVE organization members to access data

  Security:
  - Individual users can only access their own assessment scores
  - Organization members can access scores for assessments in their organization
  - No change in access for users without organizations
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can manage scores for their assessments" ON assessment_scores;
DROP POLICY IF EXISTS "Users can manage scores for their assessments or organization assessments" ON assessment_scores;

-- Create new policy that supports both individual users and organization members
CREATE POLICY "Users can manage scores for their assessments or organization assessments"
ON assessment_scores
FOR ALL
TO authenticated
USING (
  -- Allow access if user owns the assessment directly (individual users)
  EXISTS (
    SELECT 1 FROM assessments a
    WHERE a.id = assessment_id
    AND a.user_id = auth.uid()
  )
  OR
  -- Allow access if user is an ACTIVE member of the organization that owns the assessment
  EXISTS (
    SELECT 1 FROM assessments a
    JOIN organization_members om ON om.organization_id = a.organization_id
    WHERE a.id = assessment_id
    AND om.user_id = auth.uid()
    AND om.status = 'ACTIVE'
    AND a.organization_id IS NOT NULL
  )
)
WITH CHECK (
  -- Same logic for inserts/updates
  EXISTS (
    SELECT 1 FROM assessments a
    WHERE a.id = assessment_id
    AND a.user_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM assessments a
    JOIN organization_members om ON om.organization_id = a.organization_id
    WHERE a.id = assessment_id
    AND om.user_id = auth.uid()
    AND om.status = 'ACTIVE'
    AND a.organization_id IS NOT NULL
  )
); 