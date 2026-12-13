package de.phil.fitness.backend.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * @param username New login name, may equal the current one. Surrounding whitespace is removed.
 * @param email New email address, may equal the current one. Optional, {@code null} or blank removes it.
 * @param currentPassword Confirms the change, must match the stored password
 */
public record UserUpdateRequest(
        @NotBlank
        @Size(min=5, max=32)
        String username,
        @Email
        @Size(max=64)
        String email,
        @NotBlank String currentPassword
) {
    public UserUpdateRequest {
        username = username == null ? null : username.strip();
    }
}
