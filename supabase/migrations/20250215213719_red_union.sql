/*
  # Add beneficiaries and assessments management
  
  1. New Tables
    - `beneficiaries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `name` (text)
      - `surname` (text)
      - `birth_date` (date)
      - `gender` (text)
      - `notes` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      
    - `assessments`
      - `id` (uuid, primary key)
      - `beneficiary_id` (uuid, foreign key to beneficiaries)
      - `user_id` (uuid, foreign key to auth.users)
      - `barem_type` (text)
      - `assessment_date` (date)
      - `notes` (text)
      - `completeness_percentage` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      
    - `assessment_scores`
      - `id` (uuid, primary key)
      - `assessment_id` (uuid, foreign key to assessments)
      - `dimension` (text)
      - `direct_score` (integer)
      - `standard_score` (integer)
      - `percentile` (integer)
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
*/

-- Create beneficiaries table
CREATE TABLE IF NOT EXISTS beneficiaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  surname text NOT NULL,
  birth_date date,
  gender text CHECK (gender IN ('male', 'female', 'other', 'not_specified')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE beneficiaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own beneficiaries"
  ON beneficiaries
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  beneficiary_id uuid REFERENCES beneficiaries NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  barem_type text CHECK (barem_type IN ('general', 'gent_gran', 'discapacitat_intellectual', 'altres_collectius')) NOT NULL,
  assessment_date date DEFAULT CURRENT_DATE,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own assessments"
  ON assessments
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create assessment_scores table
CREATE TABLE IF NOT EXISTS assessment_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid REFERENCES assessments NOT NULL,
  dimension text NOT NULL,
  direct_score integer NOT NULL,
  standard_score integer NOT NULL,
  percentile integer NOT NULL,
  qol_index integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assessment_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage scores for their assessments"
  ON assessment_scores
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = assessment_id
      AND a.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM assessments a
      WHERE a.id = assessment_id
      AND a.user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS beneficiaries_user_id_idx 
  ON beneficiaries(user_id);

CREATE INDEX IF NOT EXISTS assessments_beneficiary_id_idx 
  ON assessments(beneficiary_id);

CREATE INDEX IF NOT EXISTS assessments_user_id_idx 
  ON assessments(user_id);

CREATE INDEX IF NOT EXISTS assessment_scores_assessment_id_idx 
  ON assessment_scores(assessment_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_beneficiaries_updated_at
  BEFORE UPDATE ON beneficiaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at
  BEFORE UPDATE ON assessments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();