package de.phil.fitness.backend.signup.dto;

import de.phil.fitness.backend.user.model.Language;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Simple DTO responsible for carrying user's data
 *
 * @param username Login name, surrounding whitespace is removed.
 * @param language Language the guest used while signing up, stored as the account's language. Optional, {@code EN} if absent.
 * @param inviteCode Code from the admin's invite. Case, spaces and hyphens are ignored.
 */
public record SignUpRequest (
    @NotBlank @Size(min=5, max=32) String username,
    @NotBlank @Size(min=8, max=72) @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$") String password,
    Language language,
    @NotBlank @Size(max = 32) String inviteCode
) {
    public SignUpRequest {
        username = username == null ? null : username.strip();
    }
}
