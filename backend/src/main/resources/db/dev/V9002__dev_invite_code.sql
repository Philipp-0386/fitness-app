-- Invite for local sign-up and the test suite. Development and CI only (dev profile).
INSERT INTO invite_code (code, label, max_uses, expires_at)
VALUES ('DEVINVITE', 'Dev and CI', 100000, TIMESTAMPTZ '2100-01-01 00:00:00+00');
