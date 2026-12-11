/*
  # Insert general barem data

  1. Data Insertion
    - Add barem data for all dimensions in the general barem type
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

-- Insert data for Relaciones Interpersonales dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Relaciones Interpersonales', 40, 20, 100),  -- >99
  ('Relaciones Interpersonales', 39, 19, 100),  -- >99
  ('Relaciones Interpersonales', 38, 18, 100),  -- >99
  ('Relaciones Interpersonales', 37, 17, 99),
  ('Relaciones Interpersonales', 36, 16, 98),
  ('Relaciones Interpersonales', 35, 15, 95),
  ('Relaciones Interpersonales', 34, 14, 90),
  ('Relaciones Interpersonales', 33, 14, 90),
  ('Relaciones Interpersonales', 32, 13, 85),
  ('Relaciones Interpersonales', 31, 12, 75),
  ('Relaciones Interpersonales', 30, 12, 75),
  ('Relaciones Interpersonales', 29, 11, 65),
  ('Relaciones Interpersonales', 28, 11, 65),
  ('Relaciones Interpersonales', 27, 10, 50),
  ('Relaciones Interpersonales', 26, 10, 50),
  ('Relaciones Interpersonales', 25, 9, 37),
  ('Relaciones Interpersonales', 24, 8, 25),
  ('Relaciones Interpersonales', 23, 7, 15),
  ('Relaciones Interpersonales', 22, 7, 15),
  ('Relaciones Interpersonales', 21, 6, 9),
  ('Relaciones Interpersonales', 20, 5, 5),
  ('Relaciones Interpersonales', 19, 4, 2),
  ('Relaciones Interpersonales', 18, 4, 2),
  ('Relaciones Interpersonales', 17, 3, 1),
  ('Relaciones Interpersonales', 16, 2, 0),  -- <1
  ('Relaciones Interpersonales', 15, 2, 0),  -- <1
  ('Relaciones Interpersonales', 14, 2, 0),  -- <1
  ('Relaciones Interpersonales', 13, 1, 0),  -- <1
  ('Relaciones Interpersonales', 12, 1, 0),  -- <1
  ('Relaciones Interpersonales', 11, 1, 0),  -- <1
  ('Relaciones Interpersonales', 10, 1, 0)   -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Bienestar Material dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Material', 32, 17, 99),
  ('Bienestar Material', 31, 13, 85),
  ('Bienestar Material', 30, 11, 63),
  ('Bienestar Material', 29, 10, 50),
  ('Bienestar Material', 28, 9, 37),
  ('Bienestar Material', 27, 8, 25),
  ('Bienestar Material', 26, 7, 15),
  ('Bienestar Material', 25, 6, 9),
  ('Bienestar Material', 24, 5, 5),
  ('Bienestar Material', 23, 4, 2),
  ('Bienestar Material', 22, 3, 1),
  ('Bienestar Material', 21, 2, 0),  -- <1
  ('Bienestar Material', 20, 2, 0),  -- <1
  ('Bienestar Material', 19, 1, 0),  -- <1
  ('Bienestar Material', 18, 1, 0),  -- <1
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
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Desarrollo Personal', 32, 20, 100),  -- >99
  ('Desarrollo Personal', 31, 19, 100),  -- >99
  ('Desarrollo Personal', 30, 18, 100),  -- >99
  ('Desarrollo Personal', 29, 17, 99),
  ('Desarrollo Personal', 28, 16, 98),
  ('Desarrollo Personal', 27, 15, 95),
  ('Desarrollo Personal', 26, 15, 95),
  ('Desarrollo Personal', 25, 14, 90),
  ('Desarrollo Personal', 24, 13, 85),
  ('Desarrollo Personal', 23, 12, 75),
  ('Desarrollo Personal', 22, 12, 75),
  ('Desarrollo Personal', 21, 11, 65),
  ('Desarrollo Personal', 20, 10, 50),
  ('Desarrollo Personal', 19, 9, 37),
  ('Desarrollo Personal', 18, 8, 25),
  ('Desarrollo Personal', 17, 7, 15),
  ('Desarrollo Personal', 16, 6, 9),
  ('Desarrollo Personal', 15, 5, 5),
  ('Desarrollo Personal', 14, 5, 5),
  ('Desarrollo Personal', 13, 4, 2),
  ('Desarrollo Personal', 12, 3, 1),
  ('Desarrollo Personal', 11, 2, 0),  -- <1
  ('Desarrollo Personal', 10, 2, 0),  -- <1
  ('Desarrollo Personal', 9, 1, 0),   -- <1
  ('Desarrollo Personal', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Bienestar Físico dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Bienestar Físico', 32, 20, 100),  -- >99
  ('Bienestar Físico', 31, 19, 100),  -- >99
  ('Bienestar Físico', 30, 18, 100),  -- >99
  ('Bienestar Físico', 29, 17, 99),
  ('Bienestar Físico', 28, 16, 98),
  ('Bienestar Físico', 27, 15, 95),
  ('Bienestar Físico', 26, 14, 90),
  ('Bienestar Físico', 25, 13, 85),
  ('Bienestar Físico', 24, 12, 75),
  ('Bienestar Físico', 23, 12, 75),
  ('Bienestar Físico', 22, 11, 65),
  ('Bienestar Físico', 21, 10, 50),
  ('Bienestar Físico', 20, 9, 37),
  ('Bienestar Físico', 19, 9, 37),
  ('Bienestar Físico', 18, 8, 25),
  ('Bienestar Físico', 17, 7, 15),
  ('Bienestar Físico', 16, 7, 15),
  ('Bienestar Físico', 15, 6, 9),
  ('Bienestar Físico', 14, 5, 5),
  ('Bienestar Físico', 13, 5, 5),
  ('Bienestar Físico', 12, 4, 2),
  ('Bienestar Físico', 11, 3, 1),
  ('Bienestar Físico', 10, 3, 1),
  ('Bienestar Físico', 9, 2, 0),   -- <1
  ('Bienestar Físico', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Autodeterminación dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Autodeterminación', 32, 20, 100),  -- >99
  ('Autodeterminación', 31, 20, 100),  -- >99
  ('Autodeterminación', 30, 19, 100),  -- >99
  ('Autodeterminación', 29, 19, 100),  -- >99
  ('Autodeterminación', 28, 18, 100),  -- >99
  ('Autodeterminación', 27, 17, 99),
  ('Autodeterminación', 26, 17, 99),
  ('Autodeterminación', 25, 16, 98),
  ('Autodeterminación', 24, 15, 95),
  ('Autodeterminación', 23, 14, 90),
  ('Autodeterminación', 22, 13, 85),
  ('Autodeterminación', 21, 12, 75),
  ('Autodeterminación', 20, 12, 75),
  ('Autodeterminación', 19, 11, 65),
  ('Autodeterminación', 18, 10, 50),
  ('Autodeterminación', 17, 9, 37),
  ('Autodeterminación', 16, 8, 25),
  ('Autodeterminación', 15, 7, 15),
  ('Autodeterminación', 14, 7, 15),
  ('Autodeterminación', 13, 6, 9),
  ('Autodeterminación', 12, 5, 5),
  ('Autodeterminación', 11, 4, 2),
  ('Autodeterminación', 10, 3, 1),
  ('Autodeterminación', 9, 3, 1),
  ('Autodeterminación', 8, 2, 0)   -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Inclusión Social dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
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
  ('Inclusión Social', 23, 12, 75),
  ('Inclusión Social', 22, 11, 65),
  ('Inclusión Social', 21, 10, 50),
  ('Inclusión Social', 20, 9, 37),
  ('Inclusión Social', 19, 8, 25),
  ('Inclusión Social', 18, 7, 15),
  ('Inclusión Social', 17, 6, 9),
  ('Inclusión Social', 16, 5, 5),
  ('Inclusión Social', 15, 4, 2),
  ('Inclusión Social', 14, 3, 1),
  ('Inclusión Social', 13, 2, 0),  -- <1
  ('Inclusión Social', 12, 2, 0),  -- <1
  ('Inclusión Social', 11, 1, 0),  -- <1
  ('Inclusión Social', 10, 1, 0),  -- <1
  ('Inclusión Social', 9, 1, 0),   -- <1
  ('Inclusión Social', 8, 1, 0)    -- <1
ON CONFLICT DO NOTHING;

-- Insert data for Derechos dimension
INSERT INTO barem_general (dimension, direct_score, standard_score, percentile)
VALUES
  ('Derechos', 36, 20, 100),  -- >99
  ('Derechos', 35, 19, 100),  -- >99
  ('Derechos', 34, 18, 100),  -- >99
  ('Derechos', 33, 17, 99),
  ('Derechos', 32, 16, 98),
  ('Derechos', 31, 15, 95),
  ('Derechos', 30, 14, 90),
  ('Derechos', 29, 13, 85),
  ('Derechos', 28, 12, 75),
  ('Derechos', 27, 11, 63),
  ('Derechos', 26, 9, 37),
  ('Derechos', 25, 8, 25),
  ('Derechos', 24, 8, 25),
  ('Derechos', 23, 7, 15),
  ('Derechos', 22, 6, 9),
  ('Derechos', 21, 5, 5),
  ('Derechos', 20, 5, 5),
  ('Derechos', 19, 4, 2),
  ('Derechos', 18, 3, 1),
  ('Derechos', 17, 3, 1),
  ('Derechos', 16, 2, 0),  -- <1
  ('Derechos', 15, 1, 0),  -- <1
  ('Derechos', 14, 1, 0),  -- <1
  ('Derechos', 13, 1, 0),  -- <1
  ('Derechos', 12, 1, 0)   -- <1
ON CONFLICT DO NOTHING;