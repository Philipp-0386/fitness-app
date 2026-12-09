package de.phil.fitness.backend.invite.dto;

import java.time.Instant;
import java.util.List;

import de.phil.fitness.backend.invite.model.InviteStatus;

/**
 * An invite as shown to the admin.
 *
 * @param status Derived from uses and expiry at the time of the request.
 * @param uses Sign-ups through this invite, oldest first.
 */
public record InviteResponse(
        Long id,
        String code,
        String label,
        int maxUses,
        Instant expiresAt,
        Instant createdAt,
        InviteStatus status,
        List<InviteUseResponse> uses
) {}
