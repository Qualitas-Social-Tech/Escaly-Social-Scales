-- Create storage buckets for scale images and recordings
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('scale-images', 'scale-images', true),
  ('scale-recordings', 'scale-recordings', true);

-- Set up storage policies for scale-images bucket
CREATE POLICY "Allow authenticated users to upload images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'scale-images'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow public read access to scale images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'scale-images');

-- Set up storage policies for scale-recordings bucket
CREATE POLICY "Allow authenticated users to upload recordings"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'scale-recordings'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow public read access to scale recordings"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'scale-recordings');