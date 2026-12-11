/*
  # Insert initial barem data

  1. Data Insertion
    - Add barem data for "Bienestar Emocional" dimension in the general barem type
    - Each row contains:
      - dimension (text)
      - direct_score (integer)
      - standard_score (integer)
      - percentile (integer)

  2. Notes
    - Special percentile values (">99" and "<1") are stored as 100 and 0 respectively
    - Data is inserted only if it doesn't already exist to prevent duplicates
*/

-- Insert data for Bienestar Emocional dimension in general barem
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Emocional', 32, 20, 100),  -- >99
  ('Bienestar Emocional', 31, 16, 98),
  ('Bienestar Emocional', 30, 14, 91),
  ('Bienestar Emocional', 29, 13, 84),
  ('Bienestar Emocional', 28, 13, 84),
  ('Bienestar Emocional', 27, 12, 75),
  ('Bienestar Emocional', 26, 12, 75),
  ('Bienestar Emocional', 25, 11, 63),
  ('Bienestar Emocional', 24, 10, 50),
  ('Bienestar Emocional', 23, 10, 50),
  ('Bienestar Emocional', 22, 9, 37),
  ('Bienestar Emocional', 21, 9, 37),
  ('Bienestar Emocional', 20, 8, 25),
  ('Bienestar Emocional', 19, 7, 16),
  ('Bienestar Emocional', 18, 7, 16),
  ('Bienestar Emocional', 17, 6, 9),
  ('Bienestar Emocional', 16, 6, 9),
  ('Bienestar Emocional', 15, 5, 5),
  ('Bienestar Emocional', 14, 4, 2),
  ('Bienestar Emocional', 13, 4, 2),
  ('Bienestar Emocional', 12, 3, 1),
  ('Bienestar Emocional', 11, 2, 0),  -- <1
  ('Bienestar Emocional', 10, 2, 0),  -- <1
  ('Bienestar Emocional', 9, 1, 0),   -- <1
  ('Bienestar Emocional', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;