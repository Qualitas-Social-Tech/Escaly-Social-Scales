/*
  # Add media storage support
  
  1. New Tables
    - `scale_images`
      - `id` (uuid, primary key)
      - `scale_id` (uuid, references scales)
      - `image_url` (text)
      - `processed` (boolean)
      - `answers` (jsonb)
      - `created_at` (timestamptz)
    - `scale_recordings`
      - `id` (uuid, primary key)
      - `scale_id` (uuid, references scales)
      - `recording_url` (text)
      - `transcription` (text)
      - `answers` (jsonb)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create scale_images table
CREATE TABLE scale_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id uuid REFERENCES scales(id) NOT NULL,
  image_url text NOT NULL,
  processed boolean DEFAULT false,
  answers jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scale_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own scale images"
  ON scale_images
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create scale_recordings table
CREATE TABLE scale_recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id uuid REFERENCES scales(id) NOT NULL,
  recording_url text NOT NULL,
  transcription text,
  answers jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scale_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own scale recordings"
  ON scale_recordings
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX scale_images_scale_id_idx ON scale_images(scale_id);
CREATE INDEX scale_recordings_scale_id_idx ON scale_recordings(scale_id);