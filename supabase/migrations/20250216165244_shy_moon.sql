-- Drop existing storage policies
DROP POLICY IF EXISTS "Allow authenticated users to upload images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete recordings" ON storage.objects;

-- Create new storage policies with user_id check
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to read images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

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

CREATE POLICY "Allow authenticated users to delete images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'scale-images' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to upload recordings"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

CREATE POLICY "Allow authenticated users to read recordings"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);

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

CREATE POLICY "Allow authenticated users to delete recordings"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'scale-recordings' AND
  auth.uid() = owner
);