package de.phil.fitness.backend.invite.service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import de.phil.fitness.backend.invite.dto.InviteCreateRequest;
import de.phil.fitness.backend.invite.dto.InviteResponse;
import de.phil.fitness.backend.invite.mapper.InviteMapper;
import de.phil.fitness.backend.invite.model.InviteCode;
import de.phil.fitness.backend.invite.repository.InviteCodeRepository;
import lombok.extern.slf4j.Slf4j;

/**
 * Creates and lists invites for the admin.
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
    private final InviteMapper inviteMapper;

    public InviteService(InviteCodeRepository inviteCodeRepository, InviteMapper inviteMapper) {
        this.inviteCodeRepository = inviteCodeRepository;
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

    @Transactional(readOnly = true)
    public List<InviteResponse> findAll() {
        Instant now = Instant.now();
        return inviteCodeRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(invite -> inviteMapper.toResponse(invite, now))
                .toList();
    }
}
