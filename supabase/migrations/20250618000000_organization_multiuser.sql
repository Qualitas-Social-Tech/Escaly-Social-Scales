-- 1. Create organizations table
CREATE TABLE organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    address text,
    phone text,
    email text,
    website text,
    logo text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. Create organization_members table
CREATE TABLE organization_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    status text NOT NULL CHECK (status IN ('PENDING', 'ACTIVE', 'INACTIVE')),
    invited_by uuid REFERENCES auth.users(id),
    invited_at timestamptz DEFAULT now(),
    joined_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(organization_id, user_id)
);

-- 3. Create organization_audit_logs table
CREATE TABLE organization_audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations(id) NOT NULL,
    user_id uuid REFERENCES auth.users(id) NOT NULL,
    action_type text NOT NULL,
    action_details jsonb NOT NULL,
    created_at timestamptz DEFAULT now()
);
CREATE INDEX idx_org_audit_logs_org_id ON organization_audit_logs(organization_id);
CREATE INDEX idx_org_audit_logs_user_id ON organization_audit_logs(user_id);
CREATE INDEX idx_org_audit_logs_created_at ON organization_audit_logs(created_at);

-- 4. Add organization_id to user_profiles
ALTER TABLE user_profiles
ADD COLUMN organization_id uuid REFERENCES organizations(id);

-- 5. Add organization_id to beneficiaries
ALTER TABLE beneficiaries
ADD COLUMN organization_id uuid REFERENCES organizations(id);

-- 6. Add organization_id to assessments
ALTER TABLE assessments
ADD COLUMN organization_id uuid REFERENCES organizations(id);

-- 7. Update RLS policies for organization-based access
-- (Example for beneficiaries, similar for assessments)
DROP POLICY IF EXISTS "Users can manage their own beneficiaries" ON beneficiaries;
CREATE POLICY "Organization members can manage organization beneficiaries"
  ON beneficiaries
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_id = beneficiaries.organization_id
      AND user_id = auth.uid()
      AND status = 'ACTIVE'
    )
  );

-- Repeat similar RLS policy for assessments
DROP POLICY IF EXISTS "Users can manage their own assessments" ON assessments;
CREATE POLICY "Organization members can manage organization assessments"
  ON assessments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_id = assessments.organization_id
      AND user_id = auth.uid()
      AND status = 'ACTIVE'
    )
  ); 