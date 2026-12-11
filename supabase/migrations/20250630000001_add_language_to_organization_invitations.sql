-- Add language column to organization_invitations table
ALTER TABLE organization_invitations 
ADD COLUMN language text NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'es', 'ca'));

-- Add index for language column for better query performance
CREATE INDEX idx_org_invitations_language ON organization_invitations(language); 