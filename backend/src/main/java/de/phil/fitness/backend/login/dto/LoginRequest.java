package de.phil.fitness.backend.login.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * @param username Login name, surrounding whitespace is removed and case is ignored
 */
public record LoginRequest(
        @NotBlank String username,
        @NotBlank String password
) {
    public LoginRequest {
        username = username == null ? null : username.strip();
    }
}
