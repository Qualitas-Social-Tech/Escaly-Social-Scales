/*
  # Add Total Quality of Life Index Data

  1. Data Insertion
    - Add Total dimension data for all barem types:
      - barem_general
      - barem_mayores
      - barem_discapacidad_intelectual
      - barem_otros_colectivos
    - Each row contains:
      - dimension: "Total"
      - direct_score (integer)
      - standard_score (integer)
      - percentile (integer)

  2. Notes
    - Special percentile values (">99" and "<1") are stored as 100 and 0 respectively
    - Data is inserted only if it doesn't already exist
    - Total scores range from 69 to 276 (sum of all dimensions)
*/

-- Insert Total data for barem_general
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Total', 276, 20, 100),  -- >99
  ('Total', 270, 19, 100),  -- >99
  ('Total', 260, 18, 100),  -- >99
  ('Total', 250, 17, 99),
  ('Total', 240, 16, 98),
  ('Total', 230, 15, 95),
  ('Total', 220, 14, 90),
  ('Total', 210, 13, 85),
  ('Total', 200, 12, 75),
  ('Total', 190, 11, 63),
  ('Total', 180, 10, 50),
  ('Total', 170, 9, 37),
  ('Total', 160, 8, 25),
  ('Total', 150, 7, 15),
  ('Total', 140, 6, 9),
  ('Total', 130, 5, 5),
  ('Total', 120, 4, 2),
  ('Total', 110, 3, 1),
  ('Total', 100, 2, 0),  -- <1
  ('Total', 90, 1, 0),   -- <1
  ('Total', 80, 1, 0),   -- <1
  ('Total', 70, 1, 0),   -- <1
  ('Total', 69, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert Total data for barem_mayores
INSERT INTO barem_mayores (dimension, direct_score, standard_score, percentile)
VALUES
  ('Total', 276, 20, 100),  -- >99
  ('Total', 270, 19, 100),  -- >99
  ('Total', 260, 18, 100),  -- >99
  ('Total', 250, 17, 99),
  ('Total', 240, 16, 98),
  ('Total', 230, 15, 95),
  ('Total', 220, 14, 90),
  ('Total', 210, 13, 85),
  ('Total', 200, 12, 75),
  ('Total', 190, 11, 63),
  ('Total', 180, 10, 50),
  ('Total', 170, 9, 37),
  ('Total', 160, 8, 25),
  ('Total', 150, 7, 15),
  ('Total', 140, 6, 9),
  ('Total', 130, 5, 5),
  ('Total', 120, 4, 2),
  ('Total', 110, 3, 1),
  ('Total', 100, 2, 0),  -- <1
  ('Total', 90, 1, 0),   -- <1
  ('Total', 80, 1, 0),   -- <1
  ('Total', 70, 1, 0),   -- <1
  ('Total', 69, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert Total data for barem_discapacidad_intelectual
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Total', 276, 20, 100),  -- >99
  ('Total', 270, 19, 100),  -- >99
  ('Total', 260, 18, 100),  -- >99
  ('Total', 250, 17, 99),
  ('Total', 240, 16, 98),
  ('Total', 230, 15, 95),
  ('Total', 220, 14, 90),
  ('Total', 210, 13, 85),
  ('Total', 200, 12, 75),
  ('Total', 190, 11, 63),
  ('Total', 180, 10, 50),
  ('Total', 170, 9, 37),
  ('Total', 160, 8, 25),
  ('Total', 150, 7, 15),
  ('Total', 140, 6, 9),
  ('Total', 130, 5, 5),
  ('Total', 120, 4, 2),
  ('Total', 110, 3, 1),
  ('Total', 100, 2, 0),  -- <1
  ('Total', 90, 1, 0),   -- <1
  ('Total', 80, 1, 0),   -- <1
  ('Total', 70, 1, 0),   -- <1
  ('Total', 69, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert Total data for barem_otros_colectivos
INSERT INTO barem_otros_colectivos (dimension, direct_score, standard_score, percentile)
VALUES
  ('Total', 276, 20, 100),  -- >99
  ('Total', 270, 19, 100),  -- >99
  ('Total', 260, 18, 100),  -- >99
  ('Total', 250, 17, 99),
  ('Total', 240, 16, 98),
  ('Total', 230, 15, 95),
  ('Total', 220, 14, 90),
  ('Total', 210, 13, 85),
  ('Total', 200, 12, 75),
  ('Total', 190, 11, 63),
  ('Total', 180, 10, 50),
  ('Total', 170, 9, 37),
  ('Total', 160, 8, 25),
  ('Total', 150, 7, 15),
  ('Total', 140, 6, 9),
  ('Total', 130, 5, 5),
  ('Total', 120, 4, 2),
  ('Total', 110, 3, 1),
  ('Total', 100, 2, 0),  -- <1
  ('Total', 90, 1, 0),   -- <1
  ('Total', 80, 1, 0),   -- <1
  ('Total', 70, 1, 0),   -- <1
  ('Total', 69, 1, 0)    -- <1
ON CONFLICT DO NOTHING;