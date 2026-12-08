package de.phil.fitness.backend.user.api;

import de.phil.fitness.backend.user.dto.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.phil.fitness.backend.auth.CurrentUser;
import de.phil.fitness.backend.common.ErrorResponse;
import de.phil.fitness.backend.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

/**
 * Account of the authenticated user. There is no id in the path, the user is always the token subject.
 */
@RestController
@RequestMapping("/backend/me")
@Tag(name = "User", description = "Account of the authenticated user")
public class UserController {

    private final UserService userService;
    private final CurrentUser currentUser;

    public UserController(UserService userService, CurrentUser currentUser) {
        this.userService = userService;
        this.currentUser = currentUser;
    }

    @GetMapping
    @Operation(summary = "Get the own account")
    @ApiResponse(responseCode = "200", description = "The authenticated user")
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<UserResponse> getUser() {
        return ResponseEntity.ok(userService.getUser(currentUser.currentUserId()));
    }

    @DeleteMapping
    @Operation(summary = "Delete the own account", description = "Deletes the user and everything the user owns. Irreversible, confirmed by the current password.")
    @ApiResponse(responseCode = "204", description = "Account deleted")
    @ApiResponse(responseCode = "400", description = "INVALID_JSON or VALIDATION_FAILED",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, "
            + "or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "403", description = "INVALID_PASSWORD: the password does not match, the session stays valid",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<Void> deleteUser(@Valid @RequestBody UserDeleteRequest req) {
        userService.deleteUser(currentUser.currentUserId(), req);
        return ResponseEntity.noContent().build();
    }

    @PutMapping
    @Operation(summary = "Update username and email", description = "Replaces both values, confirmed by the current "
            + "password. Email is optional, null or blank removes it. Resubmitting the own username or email is not "
            + "a conflict. Existing tokens stay valid.")
    @ApiResponse(responseCode = "200", description = "The updated user")
    @ApiResponse(responseCode = "400", description = "INVALID_JSON or VALIDATION_FAILED",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "403", description = "INVALID_PASSWORD: the password does not match, the session stays valid",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "409", description = "USERNAME_ALREADY_TAKEN or EMAIL_ALREADY_EXISTS: another user has the value",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<UserResponse> updateUser(@Valid @RequestBody UserUpdateRequest req) {
        return ResponseEntity.ok(userService.updateUser(currentUser.currentUserId(), req));
    }

    @PutMapping("/password")
    @Operation(summary = "Change the password", description = "Confirmed by the current password. Ends every session: "
            + "refresh tokens issued before the change are rejected, access tokens stay valid until they expire. "
            + "Returns a token pair of a new session for the caller.")
    @ApiResponse(responseCode = "200", description = "Password changed, new access and refresh token")
    @ApiResponse(responseCode = "400", description = "INVALID_JSON or VALIDATION_FAILED",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, "
            + "or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "403", description = "INVALID_PASSWORD: the current password does not match, the session stays valid",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<TokenPairResponse> updatePassword(@Valid @RequestBody PasswordUpdateRequest req) {
        return ResponseEntity.ok(userService.updatePassword(currentUser.currentUserId(), req));
    }

    @PostMapping("/logout-others")
    @Operation(summary = "Log out other devices", description = "Ends every session: refresh tokens issued before now "
            + "are rejected, access tokens stay valid until they expire. Returns a token pair of a new session for "
            + "the caller, so only the other devices are logged out.")
    @ApiResponse(responseCode = "200", description = "Other sessions ended, new access and refresh token")
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, "
            + "or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<TokenPairResponse> logoutOtherSessions() {
        return ResponseEntity.ok(userService.logoutOtherSessions(currentUser.currentUserId()));
    }

    @GetMapping("/settings")
    @Operation(summary = "Get the own settings")
    @ApiResponse(responseCode = "200", description = "The current settings")
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<UserSettingsResponse> getUserSettings() {
        return ResponseEntity.ok(userService.getUserSettings(currentUser.currentUserId()));
    }

    @PutMapping("/settings")
    @Operation(summary = "Update the own settings", description = "Replaces all settings. The time zone must be an IANA region id, e.g. Europe/Berlin.")
    @ApiResponse(responseCode = "200", description = "The updated settings")
    @ApiResponse(responseCode = "400", description = "INVALID_JSON or VALIDATION_FAILED, also for an unknown unit or time zone",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or the token's user no longer exists",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<UserSettingsResponse> updateUserSettings(@Valid @RequestBody UserSettingsUpdateRequest req) {
        return ResponseEntity.ok(userService.updateUserSettings(currentUser.currentUserId(), req));
    }
}
