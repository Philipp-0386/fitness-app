package de.phil.fitness.backend.invite.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * @param label Optional note for the admin, e.g. who the invite is for. Blank is stored as {@code null}.
 * @param maxUses Number of accounts that may sign up with the code.
 * @param validForHours Hours from now until the code expires.
 */
public record InviteCreateRequest(
        @Size(max = 64) String label,
        @NotNull @Min(1) Integer maxUses,
        @NotNull @Min(1) Integer validForHours
) {}
