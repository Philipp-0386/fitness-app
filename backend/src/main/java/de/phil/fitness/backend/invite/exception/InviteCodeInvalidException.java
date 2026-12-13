package de.phil.fitness.backend.invite.exception;

import org.springframework.http.HttpStatus;

import de.phil.fitness.backend.common.ApiException;

public class InviteCodeInvalidException extends ApiException {
    public InviteCodeInvalidException(String message) {
        super(HttpStatus.BAD_REQUEST, "INVITE_CODE_INVALID", "Invite code invalid", message);
    }
}
