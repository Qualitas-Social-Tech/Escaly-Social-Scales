-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated users to upload images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload recordings" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to read recordings" ON storage.objects;

-- Create new policies with simpler conditions
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'scale-images');

CREATE POLICY "Allow authenticated users to read images"
ON storage.objects 
FOR SELECT 
TO authenticated
USING (bucket_id = 'scale-images');

CREATE POLICY "Allow authenticated users to upload recordings"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'scale-recordings');

CREATE POLICY "Allow authenticated users to read recordings"
ON storage.objects 
FOR SELECT 
TO authenticated
USING (bucket_id = 'scale-recordings');

-- Add policies for updating and deleting objects
CREATE POLICY "Allow authenticated users to update images"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'scale-images')
WITH CHECK (bucket_id = 'scale-images');

CREATE POLICY "Allow authenticated users to delete images"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'scale-images');

CREATE POLICY "Allow authenticated users to update recordings"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'scale-recordings')
WITH CHECK (bucket_id = 'scale-recordings');

CREATE POLICY "Allow authenticated users to delete recordings"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'scale-recordings');