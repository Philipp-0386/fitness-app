package de.phil.fitness.backend.invite.mapper;

import java.time.Instant;

import org.springframework.stereotype.Component;

import de.phil.fitness.backend.invite.dto.InviteResponse;
import de.phil.fitness.backend.invite.dto.InviteUseResponse;
import de.phil.fitness.backend.invite.model.InviteCode;
import de.phil.fitness.backend.invite.model.InviteStatus;

@Component
public class InviteMapper {
    public InviteMapper() { }

    /**
     * @param now Time the status is evaluated at, the same for every invite of one response.
     */
    public InviteResponse toResponse(InviteCode invite, Instant now) {
        InviteStatus status;
        if (invite.getUses().size() >= invite.getMaxUses()) {
            status = InviteStatus.USED_UP;
        } else if (!now.isBefore(invite.getExpiresAt())) {
            status = InviteStatus.EXPIRED;
        } else {
            status = InviteStatus.OPEN;
        }

        return new InviteResponse(
                invite.getId(),
                invite.getCode(),
                invite.getLabel(),
                invite.getMaxUses(),
                invite.getExpiresAt(),
                invite.getCreatedAt(),
                status,
                invite.getUses().stream()
                        .map(use -> new InviteUseResponse(
                                use.getUser() == null ? null : use.getUser().getUsername(),
                                use.getUsedAt()))
                        .toList()
        );
    }
}
