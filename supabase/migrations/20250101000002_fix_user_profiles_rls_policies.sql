-- Fix user_profiles RLS policies to ensure organization admins can see all member data
-- This fixes the issue where inactive professionals' profile data disappears

-- Enable RLS on user_profiles if not already enabled
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Organization admins can view all member profiles" ON user_profiles;

-- Allow users to read and update their own profile
CREATE POLICY "Users can read their own profile"
ON user_profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON user_profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to insert their own profile (for new users)
CREATE POLICY "Users can insert their own profile"
ON user_profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow organization admins to view all member profiles in their organization
-- This is crucial for the professionals screen to work properly
CREATE POLICY "Organization admins can view all member profiles"
ON user_profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if user is viewing their own profile
  auth.uid() = user_id
  OR
  -- Allow if user is an admin of an organization and the profile belongs to a member of that organization
  EXISTS (
    SELECT 1 
    FROM organization_members om1
    JOIN organization_members om2 ON om1.organization_id = om2.organization_id
    WHERE om1.user_id = auth.uid()
    AND om1.role = 'ADMIN'
    AND om1.status = 'ACTIVE'
    AND om2.user_id = user_profiles.user_id
    -- Note: We don't filter by om2.status here to allow admins to see inactive members
  )
);

-- Allow organization admins to update member profiles if needed
CREATE POLICY "Organization admins can update member profiles"
ON user_profiles
FOR UPDATE
TO authenticated
USING (
  -- Allow if user is updating their own profile
  auth.uid() = user_id
  OR
  -- Allow if user is an admin of an organization and the profile belongs to a member of that organization
  EXISTS (
    SELECT 1 
    FROM organization_members om1
    JOIN organization_members om2 ON om1.organization_id = om2.organization_id
    WHERE om1.user_id = auth.uid()
    AND om1.role = 'ADMIN'
    AND om1.status = 'ACTIVE'
    AND om2.user_id = user_profiles.user_id
  )
)
WITH CHECK (
  -- Same logic for the WITH CHECK clause
  auth.uid() = user_id
  OR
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