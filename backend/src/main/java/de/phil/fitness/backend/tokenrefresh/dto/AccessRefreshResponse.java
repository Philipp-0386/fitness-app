package de.phil.fitness.backend.tokenrefresh.dto;

public record AccessRefreshResponse(
        String accessToken,
        String refreshToken
) {}
