package de.phil.fitness.backend.invite.api;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import de.phil.fitness.backend.common.ErrorResponse;
import de.phil.fitness.backend.invite.dto.InviteCreateRequest;
import de.phil.fitness.backend.invite.dto.InviteResponse;
import de.phil.fitness.backend.invite.service.InviteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

/**
 * Invite management. Restricted to ADMIN by the security filter chain.
 */
@RestController
@RequestMapping("/backend/admin/invites")
@Tag(name = "Invites", description = "Invite codes for sign-up, admin only")
public class InviteController {

    private final InviteService inviteService;

    public InviteController(InviteService inviteService) {
        this.inviteService = inviteService;
    }

    @PostMapping
    @Operation(summary = "Create an invite", description = "Generates a new code with the given number of uses and validity.")
    @ApiResponse(responseCode = "200", description = "The created invite")
    @ApiResponse(responseCode = "400", description = "INVALID_JSON or VALIDATION_FAILED",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "403", description = "ACCESS_DENIED: the user is not an admin",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<InviteResponse> createInvite(@Valid @RequestBody InviteCreateRequest request) {
        return ResponseEntity.ok(inviteService.create(request));
    }

    @GetMapping
    @Operation(summary = "List all invites", description = "Newest first, including used up and expired invites.")
    @ApiResponse(responseCode = "200", description = "All invites")
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "403", description = "ACCESS_DENIED: the user is not an admin",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<List<InviteResponse>> getInvites() {
        return ResponseEntity.ok(inviteService.findAll());
    }
}
