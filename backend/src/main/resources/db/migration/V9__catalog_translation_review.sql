-- German exercise names in gym usage: terms that are commonly said in English in German gyms keep their English form.
UPDATE exercise_translation SET name = 'Preacher Curl an der Maschine' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'machine-preacher-curl');
UPDATE exercise_translation SET name = 'SZ-Preacher Curl' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'ez-bar-preacher-curl');
UPDATE exercise_translation SET name = 'Hack Squat' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'hack-squat');
UPDATE exercise_translation SET name = 'Bulgarian Split Squat' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'bulgarian-split-squat');
UPDATE exercise_translation SET name = 'Walking Lunges' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'walking-lunge');
UPDATE exercise_translation SET name = 'Plank' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'plank');
UPDATE exercise_translation SET name = 'Side Plank' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'side-plank');
UPDATE exercise_translation SET name = 'Dead Hang' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'dead-hang');
UPDATE exercise_translation SET name = 'Glute Bridge' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'glute-bridge');
UPDATE exercise_translation SET name = 'Hyperextensions' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'back-extension');
UPDATE exercise_translation SET name = 'Straight-Arm Pulldown' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'straight-arm-pulldown');
UPDATE exercise_translation SET name = 'Cable Flys' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'cable-chest-fly');
UPDATE exercise_translation SET name = 'Low-to-High Cable Flys' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'low-to-high-cable-fly');
UPDATE exercise_translation SET name = 'Reverse Flys mit Kurzhanteln' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'bent-over-dumbbell-reverse-fly');
UPDATE exercise_translation SET name = 'Banded Lateral Walk' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'banded-lateral-walk');
UPDATE exercise_translation SET name = 'Pushdowns am Seil' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'triceps-rope-pushdown');
UPDATE exercise_translation SET name = 'SZ-Skull Crusher' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'ez-bar-skull-crusher');
UPDATE exercise_translation SET name = 'Woodchopper am Kabelzug' WHERE locale = 'de' AND exercise_id = (SELECT id FROM exercise WHERE slug = 'cable-woodchop');

-- German muscle names in gym usage.
UPDATE muscle_group_translation SET name = 'Core' WHERE locale = 'de' AND muscle_group_id = (SELECT id FROM muscle_group WHERE name = 'Core');
UPDATE muscle_group_translation SET name = 'Beinbeuger' WHERE locale = 'de' AND muscle_group_id = (SELECT id FROM muscle_group WHERE name = 'Hamstrings');
UPDATE muscle_group_translation SET name = 'Tibialis' WHERE locale = 'de' AND muscle_group_id = (SELECT id FROM muscle_group WHERE name = 'Tibialis Anterior');

-- New muscle areas and their German names.
INSERT INTO muscle_group (parent_id, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Arms'), 'Brachioradialis');
INSERT INTO muscle_group (parent_id, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Arms'), 'Brachialis');
INSERT INTO muscle_group (parent_id, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Legs'), 'Hip Flexors');
INSERT INTO muscle_group (parent_id, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Shoulders'), 'Rotator Cuff');
INSERT INTO muscle_group_translation (muscle_group_id, locale, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Brachioradialis'), 'de', 'Brachioradialis');
INSERT INTO muscle_group_translation (muscle_group_id, locale, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Brachialis'), 'de', 'Brachialis');
INSERT INTO muscle_group_translation (muscle_group_id, locale, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Hip Flexors'), 'de', 'Hüftbeuger');
INSERT INTO muscle_group_translation (muscle_group_id, locale, name) VALUES ((SELECT id FROM muscle_group WHERE name = 'Rotator Cuff'), 'de', 'Rotatorenmanschette');

-- Map exercises to the new areas. On the hammer curl, Forearms stood in for the brachioradialis.
DELETE FROM exercise_musclegroup WHERE exercise_id = (SELECT id FROM exercise WHERE slug = 'hammer-curl') AND muscle_group_id = (SELECT id FROM muscle_group WHERE name = 'Forearms');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'hammer-curl'), (SELECT id FROM muscle_group WHERE name = 'Brachioradialis'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'hammer-curl'), (SELECT id FROM muscle_group WHERE name = 'Brachialis'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'machine-preacher-curl'), (SELECT id FROM muscle_group WHERE name = 'Brachialis'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'ez-bar-preacher-curl'), (SELECT id FROM muscle_group WHERE name = 'Brachialis'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'hanging-leg-raise'), (SELECT id FROM muscle_group WHERE name = 'Hip Flexors'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'hanging-knee-raise'), (SELECT id FROM muscle_group WHERE name = 'Hip Flexors'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'decline-sit-up'), (SELECT id FROM muscle_group WHERE name = 'Hip Flexors'), 'SECONDARY');
INSERT INTO exercise_musclegroup (exercise_id, muscle_group_id, role) VALUES ((SELECT id FROM exercise WHERE slug = 'face-pull'), (SELECT id FROM muscle_group WHERE name = 'Rotator Cuff'), 'SECONDARY');

-- Show catalog exercise names in English while the UI language is German.
ALTER TABLE user_settings ADD COLUMN english_exercise_names BOOLEAN DEFAULT FALSE NOT NULL;
