/*
  # Add Quality of Life Index Table

  This migration creates and populates the table for calculating the Quality of Life Index
  (Índice de Calidad de Vida - ICV) based on the total standard scores.

  1. New Tables
    - `quality_of_life_index`
      - `id` (uuid, primary key)
      - `total_score` (integer) - Total sum of standard scores
      - `icv_score` (integer) - Quality of Life Index score
      - `percentile` (integer) - Corresponding percentile
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on the new table
    - Add policy for public read access
*/

-- Create quality of life index table
CREATE TABLE IF NOT EXISTS quality_of_life_index (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  total_score integer NOT NULL,
  icv_score integer NOT NULL,
  percentile integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE quality_of_life_index ENABLE ROW LEVEL SECURITY;

-- Add read-only policy
CREATE POLICY "Allow public read access to quality_of_life_index"
  ON quality_of_life_index
  FOR SELECT
  TO public
  USING (true);

-- Insert data from the official GENCAT scale manual
INSERT INTO quality_of_life_index (total_score, icv_score, percentile) VALUES
  (120, 138, 100),
  (119, 137, 100),
  (118, 135, 100),
  (117, 135, 99),
  (116, 134, 99),
  (115, 133, 99),
  (114, 132, 98),
  (113, 131, 98),
  (112, 130, 98),
  (111, 129, 97),
  (110, 128, 97),
  (109, 127, 97),
  (108, 126, 96),
  (107, 125, 95),
  (106, 124, 95),
  (105, 123, 94),
  (104, 122, 93),
  (103, 122, 93),
  (102, 121, 92),
  (101, 120, 91),
  (100, 119, 89),
  (99, 118, 88),
  (98, 117, 87),
  (97, 116, 86),
  (96, 115, 84),
  (95, 114, 83),
  (94, 113, 81),
  (93, 112, 79),
  (92, 111, 77),
  (91, 110, 75),
  (90, 109, 73),
  (89, 108, 71),
  (88, 107, 69),
  (87, 107, 67),
  (86, 106, 65),
  (85, 105, 62),
  (84, 104, 60),
  (83, 103, 57),
  (82, 102, 55),
  (81, 101, 53),
  (80, 100, 50),
  (79, 99, 48),
  (78, 98, 45),
  (77, 97, 43),
  (76, 96, 40),
  (75, 95, 38),
  (74, 94, 35),
  (73, 93, 33),
  (72, 92, 31),
  (71, 92, 29),
  (70, 91, 27),
  (69, 90, 25),
  (68, 89, 23),
  (67, 88, 21),
  (66, 87, 19),
  (65, 86, 17),
  (64, 85, 16),
  (63, 84, 14),
  (62, 83, 13),
  (61, 82, 12),
  (60, 81, 11),
  (59, 80, 9),
  (58, 79, 8),
  (57, 78, 8),
  (56, 78, 7),
  (55, 77, 6),
  (54, 76, 5),
  (53, 75, 5),
  (52, 74, 4),
  (51, 73, 4),
  (50, 72, 3),
  (49, 71, 3),
  (48, 70, 2),
  (47, 69, 2),
  (46, 68, 2),
  (45, 67, 1),
  (44, 66, 1),
  (43, 65, 1),
  (42, 64, 1),
  (41, 63, 1),
  (40, 62, 1),
  (39, 61, 1),
  (38, 60, 0),
  (37, 60, 0),
  (36, 59, 0),
  (35, 58, 0),
  (34, 57, 0),
  (33, 57, 0),
  (32, 56, 0),
  (31, 56, 0),
  (30, 55, 0),
  (29, 54, 0),
  (28, 53, 0),
  (27, 52, 0);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS quality_of_life_index_total_score_idx 
  ON quality_of_life_index(total_score);