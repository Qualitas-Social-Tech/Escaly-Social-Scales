-- Fix user_profiles RLS policies to allow organization admins to see inactive member profiles
-- This fixes the specific issue where inactive professionals' name, email, and last_login disappear

-- Drop existing policies that are too restrictive
DROP POLICY IF EXISTS "Organization admins can view all member profiles" ON user_profiles;

-- Recreate the policy to explicitly allow viewing inactive members
CREATE POLICY "Organization admins can view all member profiles"
ON user_profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if user is viewing their own profile
  auth.uid() = user_id
  OR
  -- Allow if user is an admin of an organization and the profile belongs to a member of that organization
  -- Note: We intentionally don't filter by om2.status to allow admins to see inactive members
  EXISTS (
    SELECT 1 
    FROM organization_members om1
    JOIN organization_members om2 ON om1.organization_id = om2.organization_id
    WHERE om1.user_id = auth.uid()
    AND om1.role = 'ADMIN'
    AND om1.status = 'ACTIVE'
    AND om2.user_id = user_profiles.user_id
  )
); 