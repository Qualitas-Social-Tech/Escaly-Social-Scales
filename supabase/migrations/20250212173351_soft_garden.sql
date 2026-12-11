/*
  # Create barems tables

  1. New Tables
    - `barem_general`
    - `barem_mayores`
    - `barem_discapacidad_intelectual`
    - `barem_otros_colectivos`

    Each table contains:
      - `id` (uuid, primary key)
      - `dimension` (text) - The dimension name
      - `direct_score` (integer) - The direct score
      - `standard_score` (integer) - The standard score
      - `percentile` (integer) - The percentile
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to read data
*/

-- Create barem_general table
CREATE TABLE IF NOT EXISTS barem_general (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension text NOT NULL,
  direct_score integer NOT NULL,
  standard_score integer NOT NULL,
  percentile integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE barem_general ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to barem_general"
  ON barem_general
  FOR SELECT
  TO public
  USING (true);

-- Create barem_mayores table
CREATE TABLE IF NOT EXISTS barem_mayores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension text NOT NULL,
  direct_score integer NOT NULL,
  standard_score integer NOT NULL,
  percentile integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE barem_mayores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to barem_mayores"
  ON barem_mayores
  FOR SELECT
  TO public
  USING (true);

-- Create barem_discapacidad_intelectual table
CREATE TABLE IF NOT EXISTS barem_discapacidad_intelectual (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension text NOT NULL,
  direct_score integer NOT NULL,
  standard_score integer NOT NULL,
  percentile integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE barem_discapacidad_intelectual ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to barem_discapacidad_intelectual"
  ON barem_discapacidad_intelectual
  FOR SELECT
  TO public
  USING (true);

-- Create barem_otros_colectivos table
CREATE TABLE IF NOT EXISTS barem_otros_colectivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dimension text NOT NULL,
  direct_score integer NOT NULL,
  standard_score integer NOT NULL,
  percentile integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE barem_otros_colectivos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to barem_otros_colectivos"
  ON barem_otros_colectivos
  FOR SELECT
  TO public
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS barem_general_dimension_direct_score_idx 
  ON barem_general(dimension, direct_score);

CREATE INDEX IF NOT EXISTS barem_mayores_dimension_direct_score_idx 
  ON barem_mayores(dimension, direct_score);

CREATE INDEX IF NOT EXISTS barem_discapacidad_intelectual_dimension_direct_score_idx 
  ON barem_discapacidad_intelectual(dimension, direct_score);

CREATE INDEX IF NOT EXISTS barem_otros_colectivos_dimension_direct_score_idx 
  ON barem_otros_colectivos(dimension, direct_score);