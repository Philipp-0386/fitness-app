-- Email is no longer part of sign-up and has no function yet. Existing addresses are kept.
ALTER TABLE userdata ALTER COLUMN email DROP NOT NULL;
