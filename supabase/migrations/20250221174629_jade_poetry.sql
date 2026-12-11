-- Enable storage
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create storage buckets for scale images and recordings if they don't exist
DO $$
BEGIN
  INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  VALUES 
    ('scale-images', 'scale-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/gif']),
    ('scale-recordings', 'scale-recordings', true, 10485760, ARRAY['audio/webm', 'audio/ogg', 'audio/wav', 'audio/mpeg'])
  ON CONFLICT (id) DO NOTHING;
END $$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete recordings" ON storage.objects;

-- Create storage policies with user_id check
DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to upload images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'scale-images' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to read images"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'scale-images' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to update images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'scale-images' AND
    auth.uid() = owner
  )
  WITH CHECK (
    bucket_id = 'scale-images' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to delete images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'scale-images' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to upload recordings"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'scale-recordings' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to read recordings"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'scale-recordings' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to update recordings"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'scale-recordings' AND
    auth.uid() = owner
  )
  WITH CHECK (
    bucket_id = 'scale-recordings' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ 
BEGIN
  CREATE POLICY "Allow authenticated users to delete recordings"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'scale-recordings' AND
    auth.uid() = owner
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;