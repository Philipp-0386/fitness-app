package de.phil.fitness.backend.invite.service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.phil.fitness.backend.invite.dto.InviteCreateRequest;
import de.phil.fitness.backend.invite.dto.InviteResponse;
import de.phil.fitness.backend.invite.exception.InviteCodeInvalidException;
import de.phil.fitness.backend.invite.mapper.InviteMapper;
import de.phil.fitness.backend.invite.model.InviteCode;
import de.phil.fitness.backend.invite.model.InviteCodeUse;
import de.phil.fitness.backend.invite.repository.InviteCodeRepository;
import de.phil.fitness.backend.invite.repository.InviteCodeUseRepository;
import de.phil.fitness.backend.user.model.User;
import lombok.extern.slf4j.Slf4j;

/**
 * Creates and lists invites for the admin and claims them during sign-up.
 */
@Service
@Transactional
@Slf4j
public class InviteService {
    /** No 0/O and 1/I/L, so a code read out or typed from a screenshot cannot be mistaken. */
    private static final String CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 8;

    private final SecureRandom random = new SecureRandom();
    private final InviteCodeRepository inviteCodeRepository;
    private final InviteCodeUseRepository inviteCodeUseRepository;
    private final InviteMapper inviteMapper;

    public InviteService(InviteCodeRepository inviteCodeRepository, InviteCodeUseRepository inviteCodeUseRepository,
            InviteMapper inviteMapper) {
        this.inviteCodeRepository = inviteCodeRepository;
        this.inviteCodeUseRepository = inviteCodeUseRepository;
        this.inviteMapper = inviteMapper;
    }

    public InviteResponse create(InviteCreateRequest request) {
        String code;
        do {
            StringBuilder sb = new StringBuilder(CODE_LENGTH);
            for (int i = 0; i < CODE_LENGTH; i++) {
                sb.append(CODE_ALPHABET.charAt(random.nextInt(CODE_ALPHABET.length())));
            }
            code = sb.toString();
        } while (inviteCodeRepository.existsByCode(code));

        String label = request.label() == null || request.label().isBlank() ? null : request.label().trim();
        Instant now = Instant.now();
        InviteCode saved = inviteCodeRepository.save(new InviteCode(
                code,
                label,
                request.maxUses(),
                now.plus(Duration.ofHours(request.validForHours()))));

        log.info("Invite created. inviteId={}", saved.getId());
        return inviteMapper.toResponse(saved, now);
    }

    /**
     * Locks the invite row, so two sign-ups cannot both take the last slot.
     * @throws InviteCodeInvalidException if the code is unknown, used up or expired
     */
    public InviteCode claim(String rawCode) {
        String code = rawCode.trim().toUpperCase(Locale.ROOT).replace("-", "").replace(" ", "");
        InviteCode invite = inviteCodeRepository.findWithLockByCode(code)
                .orElseThrow(() -> new InviteCodeInvalidException("Invite code invalid: unknown code"));
        if (invite.getUses().size() >= invite.getMaxUses()) {
            throw new InviteCodeInvalidException("Invite code invalid: used up. inviteId=" + invite.getId());
        }
        if (!Instant.now().isBefore(invite.getExpiresAt())) {
            throw new InviteCodeInvalidException("Invite code invalid: expired. inviteId=" + invite.getId());
        }
        return invite;
    }

    public void recordUse(InviteCode invite, User user) {
        inviteCodeUseRepository.save(new InviteCodeUse(invite, user, Instant.now()));
    }

    @Transactional(readOnly = true)
    public List<InviteResponse> findAll() {
        Instant now = Instant.now();
        return inviteCodeRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(invite -> inviteMapper.toResponse(invite, now))
                .toList();
    }
}
