/*
  # Add remaining GENCAT questions

  1. Content
    - Add questions for Material Wellbeing
    - Add questions for Personal Development
    - Add questions for Physical Wellbeing
    - Add questions for Self-determination
    - Add questions for Social Inclusion
    - Add questions for Rights

  2. Notes
    - Questions are added in Catalan
    - Each question maintains its original order and number
    - Inverted scoring is properly marked
*/

-- Insert questions for Material Wellbeing
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'material')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 19, 'El lloc on viu li impedeix portar un estil de vida saludable (sorolls, fums, olors, foscor, escassa ventilació, desperfectes, inaccessibilitat...)', true, 1),
  ((SELECT id FROM dim_id), 20, 'El lloc on treballa compleix amb les normes de seguretat', false, 2),
  ((SELECT id FROM dim_id), 21, 'Disposa dels béns materials que necessita', false, 3),
  ((SELECT id FROM dim_id), 22, 'Es mostra descontent amb el lloc on viu', true, 4),
  ((SELECT id FROM dim_id), 23, 'El lloc on viu està net', false, 5),
  ((SELECT id FROM dim_id), 24, 'Disposa dels recursos econòmics necessaris per cobrir les seves necessitats bàsiques', false, 6),
  ((SELECT id FROM dim_id), 25, 'Els seus ingressos són insuficients per permetre-li accedir a capricis', true, 7),
  ((SELECT id FROM dim_id), 26, 'El lloc on viu està adaptat a les seves necessitats', false, 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Personal Development
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'development')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 27, 'Mostra dificultat per adaptar-se a les situacions que se li presenten', true, 1),
  ((SELECT id FROM dim_id), 28, 'Té accés a noves tecnologies (Internet, telèfon mòbil, etc.)', false, 2),
  ((SELECT id FROM dim_id), 29, 'La feina que desenvolupa li permet l''aprenentatge de noves habilitats', false, 3),
  ((SELECT id FROM dim_id), 30, 'Mostra dificultats per resoldre amb eficàcia els problemes que se li plantegen', true, 4),
  ((SELECT id FROM dim_id), 31, 'Desenvolupa la seva feina de manera competent i responsable', false, 5),
  ((SELECT id FROM dim_id), 32, 'El servei al qual acudeix pren en consideració el seu desenvolupament personal i aprenentatge d''habilitats noves', false, 6),
  ((SELECT id FROM dim_id), 33, 'Participa en l''elaboració del seu programa individual', false, 7),
  ((SELECT id FROM dim_id), 34, 'Es mostra desmotivat en la seva feina', true, 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Physical Wellbeing
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'physical')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 35, 'Té problemes de son', true, 1),
  ((SELECT id FROM dim_id), 36, 'Disposa d''ajudes tècniques si les necessita', false, 2),
  ((SELECT id FROM dim_id), 37, 'Els seus hàbits d''alimentació són saludables', false, 3),
  ((SELECT id FROM dim_id), 38, 'El seu estat de salut li permet portar una activitat normal', false, 4),
  ((SELECT id FROM dim_id), 39, 'Té una bona higiene personal', false, 5),
  ((SELECT id FROM dim_id), 40, 'En el servei al qual acudeix es supervisa la medicació que pren', false, 6),
  ((SELECT id FROM dim_id), 41, 'Els seus problemes de salut li produeixen dolor i malestar', true, 7),
  ((SELECT id FROM dim_id), 42, 'Té dificultats d''accés a recursos d''atenció sanitària (atenció preventiva, general, a domicili, hospitalària, etc.)', true, 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Self-determination
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'self_determination')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 43, 'Té metes, objectius i interessos personals', false, 1),
  ((SELECT id FROM dim_id), 44, 'Tria com passar el seu temps lliure', false, 2),
  ((SELECT id FROM dim_id), 45, 'En el servei al qual acudeix tenen en compte les seves preferències', false, 3),
  ((SELECT id FROM dim_id), 46, 'Defensa les seves idees i opinions', false, 4),
  ((SELECT id FROM dim_id), 47, 'Altres persones decideixen sobre la seva vida personal', true, 5),
  ((SELECT id FROM dim_id), 48, 'Altres persones decideixen com gastar els seus diners', true, 6),
  ((SELECT id FROM dim_id), 49, 'Altres persones decideixen l''hora a la qual se''n va a dormir', true, 7),
  ((SELECT id FROM dim_id), 50, 'Organitza la seva pròpia vida', false, 8),
  ((SELECT id FROM dim_id), 51, 'Tria amb qui viure', false, 9)
ON CONFLICT DO NOTHING;

-- Insert questions for Social Inclusion
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'social')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 52, 'Utilitza entorns comunitaris (piscines públiques, cinemes, teatres, museus, biblioteques...)', false, 1),
  ((SELECT id FROM dim_id), 53, 'La seva família li dóna suport quan ho necessita', false, 2),
  ((SELECT id FROM dim_id), 54, 'Existeixen barreres físiques, culturals o socials que dificulten la seva inclusió social', true, 3),
  ((SELECT id FROM dim_id), 55, 'No té els suports necessaris per participar activament en la vida de la seva comunitat', true, 4),
  ((SELECT id FROM dim_id), 56, 'Els seus amics li donen suport quan ho necessita', false, 5),
  ((SELECT id FROM dim_id), 57, 'El servei al qual acudeix fomenta la seva participació en diverses activitats a la comunitat', false, 6),
  ((SELECT id FROM dim_id), 58, 'Els seus amics es limiten als que assisteixen al mateix servei', true, 7),
  ((SELECT id FROM dim_id), 59, 'És rebutjat o discriminat pels altres', true, 8)
ON CONFLICT DO NOTHING;

-- Insert questions for Rights
WITH dim_id AS (SELECT id FROM scale_dimensions WHERE code = 'rights')
INSERT INTO scale_questions (dimension_id, question_number, text, inverted, "order")
VALUES
  ((SELECT id FROM dim_id), 60, 'La seva família vulnera la seva intimitat (llegeix la seva correspondència, entra sense trucar a la porta...)', true, 1),
  ((SELECT id FROM dim_id), 61, 'En el seu entorn és tractat amb respecte', false, 2),
  ((SELECT id FROM dim_id), 62, 'Disposa d''informació sobre els seus drets fonamentals com a ciutadà', false, 3),
  ((SELECT id FROM dim_id), 63, 'Mostra dificultats per defensar els seus drets quan aquests són violats', true, 4),
  ((SELECT id FROM dim_id), 64, 'En el servei al qual acudeix es respecta la seva intimitat', false, 5),
  ((SELECT id FROM dim_id), 65, 'En el servei al qual acudeix es respecten les seves possessions i dret a la propietat', false, 6),
  ((SELECT id FROM dim_id), 66, 'Té limitat algun dret legal (ciutadania, vot, processos legals, respecte a les seves creences, valors, etc.)', true, 7),
  ((SELECT id FROM dim_id), 67, 'En el servei al qual acudeix es respecten i defensen els seus drets (confidencialitat, informació sobre els seus drets com a usuari...)', false, 8),
  ((SELECT id FROM dim_id), 68, 'El servei respecta la privacitat de la informació', false, 9),
  ((SELECT id FROM dim_id), 69, 'Pateix situacions d''explotació, violència o abusos', true, 10)
ON CONFLICT DO NOTHING;