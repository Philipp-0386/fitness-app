package de.phil.fitness.backend.signup.service;

import org.springframework.stereotype.Service;

import de.phil.fitness.backend.invite.model.InviteCode;
import de.phil.fitness.backend.invite.service.InviteService;
import de.phil.fitness.backend.signup.SignUpProperties;
import de.phil.fitness.backend.signup.dto.SignUpRequest;
import de.phil.fitness.backend.signup.dto.SignUpResponse;
import de.phil.fitness.backend.signup.exception.SignUpDisabledException;
import de.phil.fitness.backend.signup.mapper.SignUpMapper;
import de.phil.fitness.backend.user.exception.UsernameAlreadyTakenException;
import de.phil.fitness.backend.user.model.User;
import de.phil.fitness.backend.user.service.UserService;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

/**
 * Handles user creation process.
 */
@Service
@Transactional
@Slf4j
public class SignUpService {
    private final UserService userService;
    private final SignUpMapper signUpMapper;
    private final SignUpProperties signUpProperties;
    private final InviteService inviteService;

    public SignUpService(UserService userService, SignUpMapper mapper, SignUpProperties signUpProperties,
            InviteService inviteService) {
        this.userService = userService;
        this.signUpMapper = mapper;
        this.signUpProperties = signUpProperties;
        this.inviteService = inviteService;
    }

    /**
     * Creates a new user after verifying parsed information.
     * @param dto containing the user's data, must not be {@code null}
     * @return returns a {@link SignUpResponse} object after successful creation
     */
    public SignUpResponse createUser(SignUpRequest dto) {
        if(!signUpProperties.enabled()) {
            throw new SignUpDisabledException("Currently not allowed");
        }
        log.debug("User creation initiated");
        InviteCode invite = inviteService.claim(dto.inviteCode());
        if(userService.existsByUsername(dto.username())) {
            throw new UsernameAlreadyTakenException(
                    "Username already taken!");
        }
        User userEntity = signUpMapper.mapRequestToUserEntity(dto);
        User savedUser = userService.createUser(userEntity, dto.password(), dto.language());
        inviteService.recordUse(invite, savedUser);
        log.info("User creation successful. userId={} inviteId={}", savedUser.getId(), invite.getId());
        return signUpMapper.mapUserEntityToResponse(savedUser);
    }
}
