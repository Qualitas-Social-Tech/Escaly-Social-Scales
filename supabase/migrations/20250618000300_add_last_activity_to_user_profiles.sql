-- Add last_login column to user_profiles
ALTER TABLE user_profiles
ADD COLUMN last_login timestamp with time zone NULL; 