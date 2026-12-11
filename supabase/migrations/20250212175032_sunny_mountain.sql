/*
  # Insert discapacidad intelectual barem data

  1. Data Insertion
    - Add barem data for all dimensions in the discapacidad_intelectual barem type
    - Each row contains:
      - dimension (text)
      - direct_score (integer)
      - standard_score (integer)
      - percentile (integer)

  2. Notes
    - Special percentile values (">99" and "<1") are stored as 100 and 0 respectively
    - Data is inserted only if it doesn't already exist to prevent duplicates
    - Dimensions included:
      - Bienestar Emocional (BE)
      - Relaciones Interpersonales (RI)
      - Bienestar Material (BM)
      - Desarrollo Personal (DP)
      - Bienestar Físico (BF)
      - Autodeterminación (AU)
      - Inclusión Social (IS)
      - Derechos (DR)
*/

-- Insert data for Bienestar Emocional dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Emocional', 32, 20, 100),  -- >99
  ('Bienestar Emocional', 31, 17, 99),
  ('Bienestar Emocional', 30, 16, 98),
  ('Bienestar Emocional', 29, 15, 95),
  ('Bienestar Emocional', 28, 14, 90),
  ('Bienestar Emocional', 27, 13, 84),
  ('Bienestar Emocional', 26, 12, 75),
  ('Bienestar Emocional', 25, 11, 63),
  ('Bienestar Emocional', 24, 10, 50),
  ('Bienestar Emocional', 23, 9, 37),
  ('Bienestar Emocional', 22, 8, 25),
  ('Bienestar Emocional', 21, 7, 15),
  ('Bienestar Emocional', 20, 6, 9),
  ('Bienestar Emocional', 19, 5, 5),
  ('Bienestar Emocional', 18, 4, 2),
  ('Bienestar Emocional', 17, 3, 1),
  ('Bienestar Emocional', 16, 2, 0),  -- <1
  ('Bienestar Emocional', 15, 1, 0),  -- <1
  ('Bienestar Emocional', 14, 1, 0),  -- <1
  ('Bienestar Emocional', 13, 1, 0),  -- <1
  ('Bienestar Emocional', 12, 1, 0),  -- <1
  ('Bienestar Emocional', 11, 1, 0),  -- <1
  ('Bienestar Emocional', 10, 1, 0),  -- <1
  ('Bienestar Emocional', 9, 1, 0),   -- <1
  ('Bienestar Emocional', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Relaciones Interpersonales dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Relaciones Interpersonales', 40, 20, 100),  -- >99
  ('Relaciones Interpersonales', 39, 20, 100),  -- >99
  ('Relaciones Interpersonales', 38, 19, 100),  -- >99
  ('Relaciones Interpersonales', 37, 18, 100),  -- >99
  ('Relaciones Interpersonales', 36, 18, 100),  -- >99
  ('Relaciones Interpersonales', 35, 17, 99),
  ('Relaciones Interpersonales', 34, 16, 98),
  ('Relaciones Interpersonales', 33, 15, 95),
  ('Relaciones Interpersonales', 32, 14, 90),
  ('Relaciones Interpersonales', 31, 13, 85),
  ('Relaciones Interpersonales', 30, 12, 75),
  ('Relaciones Interpersonales', 29, 12, 75),
  ('Relaciones Interpersonales', 28, 11, 63),
  ('Relaciones Interpersonales', 27, 10, 50),
  ('Relaciones Interpersonales', 26, 9, 37),
  ('Relaciones Interpersonales', 25, 8, 25),
  ('Relaciones Interpersonales', 24, 7, 15),
  ('Relaciones Interpersonales', 23, 6, 9),
  ('Relaciones Interpersonales', 22, 5, 5),
  ('Relaciones Interpersonales', 21, 4, 2),
  ('Relaciones Interpersonales', 20, 3, 1),
  ('Relaciones Interpersonales', 19, 2, 0),  -- <1
  ('Relaciones Interpersonales', 18, 2, 0),  -- <1
  ('Relaciones Interpersonales', 17, 1, 0),  -- <1
  ('Relaciones Interpersonales', 16, 1, 0),  -- <1
  ('Relaciones Interpersonales', 15, 1, 0),  -- <1
  ('Relaciones Interpersonales', 14, 1, 0),  -- <1
  ('Relaciones Interpersonales', 13, 1, 0),  -- <1
  ('Relaciones Interpersonales', 12, 1, 0),  -- <1
  ('Relaciones Interpersonales', 11, 1, 0),  -- <1
  ('Relaciones Interpersonales', 10, 1, 0)   -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Bienestar Material dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Material', 32, 18, 100),  -- >99
  ('Bienestar Material', 31, 15, 95),
  ('Bienestar Material', 30, 13, 85),
  ('Bienestar Material', 29, 12, 75),
  ('Bienestar Material', 28, 11, 63),
  ('Bienestar Material', 27, 10, 50),
  ('Bienestar Material', 26, 9, 37),
  ('Bienestar Material', 25, 8, 25),
  ('Bienestar Material', 24, 7, 15),
  ('Bienestar Material', 23, 6, 9),
  ('Bienestar Material', 22, 5, 5),
  ('Bienestar Material', 21, 4, 2),
  ('Bienestar Material', 20, 3, 1),
  ('Bienestar Material', 19, 2, 0),  -- <1
  ('Bienestar Material', 18, 2, 0),  -- <1
  ('Bienestar Material', 17, 1, 0),  -- <1
  ('Bienestar Material', 16, 1, 0),  -- <1
  ('Bienestar Material', 15, 1, 0),  -- <1
  ('Bienestar Material', 14, 1, 0),  -- <1
  ('Bienestar Material', 13, 1, 0),  -- <1
  ('Bienestar Material', 12, 1, 0),  -- <1
  ('Bienestar Material', 11, 1, 0),  -- <1
  ('Bienestar Material', 10, 1, 0),  -- <1
  ('Bienestar Material', 9, 1, 0),   -- <1
  ('Bienestar Material', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Desarrollo Personal dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Desarrollo Personal', 32, 20, 100),  -- >99
  ('Desarrollo Personal', 31, 20, 100),  -- >99
  ('Desarrollo Personal', 30, 19, 100),  -- >99
  ('Desarrollo Personal', 29, 18, 100),  -- >99
  ('Desarrollo Personal', 28, 17, 99),
  ('Desarrollo Personal', 27, 16, 98),
  ('Desarrollo Personal', 26, 15, 95),
  ('Desarrollo Personal', 25, 14, 90),
  ('Desarrollo Personal', 24, 13, 85),
  ('Desarrollo Personal', 23, 12, 75),
  ('Desarrollo Personal', 22, 11, 63),
  ('Desarrollo Personal', 21, 10, 50),
  ('Desarrollo Personal', 20, 9, 37),
  ('Desarrollo Personal', 19, 8, 25),
  ('Desarrollo Personal', 18, 7, 15),
  ('Desarrollo Personal', 17, 6, 9),
  ('Desarrollo Personal', 16, 5, 5),
  ('Desarrollo Personal', 15, 4, 2),
  ('Desarrollo Personal', 14, 3, 1),
  ('Desarrollo Personal', 13, 2, 0),  -- <1
  ('Desarrollo Personal', 12, 2, 0),  -- <1
  ('Desarrollo Personal', 11, 1, 0),  -- <1
  ('Desarrollo Personal', 10, 1, 0),  -- <1
  ('Desarrollo Personal', 9, 1, 0),   -- <1
  ('Desarrollo Personal', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Bienestar Físico dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Físico', 32, 20, 100),  -- >99
  ('Bienestar Físico', 31, 20, 100),  -- >99
  ('Bienestar Físico', 30, 19, 100),  -- >99
  ('Bienestar Físico', 29, 18, 100),  -- >99
  ('Bienestar Físico', 28, 17, 99),
  ('Bienestar Físico', 27, 16, 98),
  ('Bienestar Físico', 26, 15, 95),
  ('Bienestar Físico', 25, 14, 90),
  ('Bienestar Físico', 24, 13, 85),
  ('Bienestar Físico', 23, 12, 75),
  ('Bienestar Físico', 22, 11, 63),
  ('Bienestar Físico', 21, 10, 50),
  ('Bienestar Físico', 20, 9, 37),
  ('Bienestar Físico', 19, 8, 25),
  ('Bienestar Físico', 18, 7, 15),
  ('Bienestar Físico', 17, 6, 9),
  ('Bienestar Físico', 16, 5, 5),
  ('Bienestar Físico', 15, 4, 2),
  ('Bienestar Físico', 14, 3, 1),
  ('Bienestar Físico', 13, 2, 0),  -- <1
  ('Bienestar Físico', 12, 2, 0),  -- <1
  ('Bienestar Físico', 11, 1, 0),  -- <1
  ('Bienestar Físico', 10, 1, 0),  -- <1
  ('Bienestar Físico', 9, 1, 0),   -- <1
  ('Bienestar Físico', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Autodeterminación dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Autodeterminación', 32, 20, 100),  -- >99
  ('Autodeterminación', 31, 20, 100),  -- >99
  ('Autodeterminación', 30, 19, 100),  -- >99
  ('Autodeterminación', 29, 19, 100),  -- >99
  ('Autodeterminación', 28, 18, 100),  -- >99
  ('Autodeterminación', 27, 17, 99),
  ('Autodeterminación', 26, 16, 98),
  ('Autodeterminación', 25, 15, 95),
  ('Autodeterminación', 24, 14, 90),
  ('Autodeterminación', 23, 13, 85),
  ('Autodeterminación', 22, 12, 75),
  ('Autodeterminación', 21, 11, 63),
  ('Autodeterminación', 20, 10, 50),
  ('Autodeterminación', 19, 9, 37),
  ('Autodeterminación', 18, 8, 25),
  ('Autodeterminación', 17, 7, 15),
  ('Autodeterminación', 16, 6, 9),
  ('Autodeterminación', 15, 5, 5),
  ('Autodeterminación', 14, 4, 2),
  ('Autodeterminación', 13, 3, 1),
  ('Autodeterminación', 12, 2, 0),  -- <1
  ('Autodeterminación', 11, 1, 0),  -- <1
  ('Autodeterminación', 10, 1, 0),  -- <1
  ('Autodeterminación', 9, 1, 0),   -- <1
  ('Autodeterminación', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Inclusión Social dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Inclusión Social', 32, 20, 100),  -- >99
  ('Inclusión Social', 31, 19, 100),  -- >99
  ('Inclusión Social', 30, 18, 100),  -- >99
  ('Inclusión Social', 29, 17, 99),
  ('Inclusión Social', 28, 16, 98),
  ('Inclusión Social', 27, 15, 95),
  ('Inclusión Social', 26, 14, 90),
  ('Inclusión Social', 25, 13, 85),
  ('Inclusión Social', 24, 12, 75),
  ('Inclusión Social', 23, 11, 63),
  ('Inclusión Social', 22, 10, 50),
  ('Inclusión Social', 21, 9, 37),
  ('Inclusión Social', 20, 8, 25),
  ('Inclusión Social', 19, 7, 15),
  ('Inclusión Social', 18, 6, 9),
  ('Inclusión Social', 17, 5, 5),
  ('Inclusión Social', 16, 4, 2),
  ('Inclusión Social', 15, 3, 1),
  ('Inclusión Social', 14, 2, 0),  -- <1
  ('Inclusión Social', 13, 2, 0),  -- <1
  ('Inclusión Social', 12, 1, 0),  -- <1
  ('Inclusión Social', 11, 1, 0),  -- <1
  ('Inclusión Social', 10, 1, 0),  -- <1
  ('Inclusión Social', 9, 1, 0),   -- <1
  ('Inclusión Social', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Derechos dimension
INSERT INTO barem_discapacidad_intelectual (dimension, direct_score, standard_score, percentile)
VALUES
  ('Derechos', 36, 20, 100),  -- >99
  ('Derechos', 35, 20, 100),  -- >99
  ('Derechos', 34, 19, 100),  -- >99
  ('Derechos', 33, 18, 100),  -- >99
  ('Derechos', 32, 17, 99),
  ('Derechos', 31, 16, 98),
  ('Derechos', 30, 15, 95),
  ('Derechos', 29, 14, 90),
  ('Derechos', 28, 13, 85),
  ('Derechos', 27, 12, 75),
  ('Derechos', 26, 11, 63),
  ('Derechos', 25, 9, 37),
  ('Derechos', 24, 8, 25),
  ('Derechos', 23, 7, 15),
  ('Derechos', 22, 6, 9),
  ('Derechos', 21, 5, 5),
  ('Derechos', 20, 4, 2),
  ('Derechos', 19, 3, 1),
  ('Derechos', 18, 2, 0),  -- <1
  ('Derechos', 17, 2, 0),  -- <1
  ('Derechos', 16, 1, 0),  -- <1
  ('Derechos', 15, 1, 0),  -- <1
  ('Derechos', 14, 1, 0),  -- <1
  ('Derechos', 13, 1, 0),  -- <1
  ('Derechos', 12, 1, 0)   -- <1
ON CONFLICT DO NOTHING;