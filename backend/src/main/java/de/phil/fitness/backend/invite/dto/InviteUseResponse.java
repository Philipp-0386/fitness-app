package de.phil.fitness.backend.invite.dto;

import java.time.Instant;

/**
 * @param username Account that signed up with the invite, {@code null} if the account was deleted.
 * @param usedAt Time of sign-up.
 */
public record InviteUseResponse(
        String username,
        Instant usedAt
) {}
