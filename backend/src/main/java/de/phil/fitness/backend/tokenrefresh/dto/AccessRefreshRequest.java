package de.phil.fitness.backend.tokenrefresh.dto;

import jakarta.validation.constraints.NotBlank;

public record AccessRefreshRequest(
        @NotBlank String refreshToken
) {}
