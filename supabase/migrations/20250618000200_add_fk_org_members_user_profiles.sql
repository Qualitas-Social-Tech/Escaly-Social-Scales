-- Add a foreign key from organization_members.user_id to user_profiles.user_id
ALTER TABLE organization_members
ADD CONSTRAINT fk_org_members_user_profiles
FOREIGN KEY (user_id) REFERENCES user_profiles(user_id) ON DELETE CASCADE; 