-- Invites created by the admin. A code is valid while it has free uses and has not expired.
CREATE TABLE invite_code (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code VARCHAR(16) UNIQUE NOT NULL,
    label VARCHAR(64),
    max_uses INTEGER NOT NULL CHECK (max_uses >= 1),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- One row per sign-up through an invite. user_id becomes null when the account is deleted, the use still counts.
CREATE TABLE userdata_invite_code (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    invite_code_id BIGINT NOT NULL,
    user_id BIGINT UNIQUE,
    used_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_userdata_invite_code_invite FOREIGN KEY (invite_code_id) REFERENCES invite_code(id),
    CONSTRAINT fk_userdata_invite_code_user FOREIGN KEY (user_id) REFERENCES userdata(id) ON DELETE SET NULL
);