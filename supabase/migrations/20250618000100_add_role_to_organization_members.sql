-- 1. Add role column to organization_members
ALTER TABLE organization_members
ADD COLUMN role text NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('ADMIN', 'MEMBER'));

-- 2. Set role to 'ADMIN' for the only active member in each organization
UPDATE organization_members om
SET role = 'ADMIN'
FROM (
  SELECT organization_id, user_id
  FROM organization_members
  WHERE status = 'ACTIVE'
  GROUP BY organization_id, user_id
  HAVING COUNT(*) = 1
) sub
WHERE om.organization_id = sub.organization_id
  AND om.user_id = sub.user_id
  AND om.status = 'ACTIVE';

-- 3. (Optional) You may want to manually promote other users to ADMIN later if needed. 