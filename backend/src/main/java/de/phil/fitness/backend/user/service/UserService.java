package de.phil.fitness.backend.user.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import de.phil.fitness.backend.auth.token.JwtService;

import de.phil.fitness.backend.user.dto.*;
import de.phil.fitness.backend.user.model.Language;
import de.phil.fitness.backend.user.model.UserSettings;
import de.phil.fitness.backend.user.repository.UserSettingsRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import de.phil.fitness.backend.user.exception.DefaultRoleNotFoundException;
import de.phil.fitness.backend.user.exception.EmailAlreadyExistsException;
import de.phil.fitness.backend.user.exception.InvalidPasswordException;
import de.phil.fitness.backend.user.exception.PasswordUnchangedException;
import de.phil.fitness.backend.user.exception.UserNotFoundException;
import de.phil.fitness.backend.user.exception.UsernameAlreadyTakenException;
import de.phil.fitness.backend.user.mapper.UserMapper;
import de.phil.fitness.backend.user.model.Role;
import de.phil.fitness.backend.user.model.User;
import de.phil.fitness.backend.user.repository.RoleRepository;
import de.phil.fitness.backend.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

/**
 * Encapsulates the logic of the user domain, including the account endpoints of the authenticated user.
 * Other services must use this class instead of accessing the user repositories directly.
 */
@Service
@Transactional
@Slf4j
public class UserService {
    private static final long DEFAULT_ROLE_ID = 1L;
    // names that look official or belong to the prod seed, lower case
    private static final Set<String> RESERVED_USERNAMES = Set.of("admin", "administrator", "root", "tester", "luca1");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final EntityManager entityManager;
    private final UserMapper userMapper;
    private final UserSettingsRepository userSettingsRepository;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder,
                       EntityManager entityManager, UserMapper userMapper, UserSettingsRepository userSettingsRepository,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.entityManager = entityManager;
        this.userMapper = userMapper;
        this.userSettingsRepository = userSettingsRepository;
        this.jwtService = jwtService;
    }

    /**
     * @param username username to check, must not be {@code null}
     * @return {@code true} if a user with this username already exists or the name is reserved, ignoring case
     */
    public boolean isUsernameTaken(String username) {
        return RESERVED_USERNAMES.contains(username.toLowerCase(Locale.ROOT))
                || userRepository.existsByUsernameIgnoreCase(username);
    }

    /**
     * @param userId id to check, must not be {@code null}
     * @return {@code true} if a user with this id exists
     */
    public boolean existsById(Long userId) {
        return userRepository.existsById(userId);
    }

    /**
     * @param userId id to look up, must not be {@code null}
     * @return the user, or an empty {@link Optional} if none exists
     */
    public Optional<User> findById(Long userId) {
        return userRepository.findById(userId);
    }

    /**
     * @param username username to look up, must not be {@code null}
     * @return the user matching regardless of case, or an empty {@link Optional} if none exists
     */
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsernameIgnoreCase(username);
    }

    /**
     * Persists a new user with the default role and a hashed password.
     * @param user the user entity to persist, must not be {@code null}
     * @param rawPassword the plain text password, which gets hashed before saving
     * @param language the language of the new account, {@code null} for the default {@code EN}
     * @return the saved {@link User}
     * @throws DefaultRoleNotFoundException if the default role does not exist
     */
    public User createUser(User user, String rawPassword, Language language) {
        Role defaultRole = roleRepository.findById(DEFAULT_ROLE_ID)
                .orElseThrow(() -> new DefaultRoleNotFoundException("Default role not found during user creation!"));
        user.setRole(defaultRole);
        user.setPasswordHashed(passwordEncoder.encode(rawPassword));
        User saved = userRepository.save(user);
        UserSettings settings = new UserSettings(saved.getId());
        if (language != null) {
            settings.setLanguage(language);
        }
        userSettingsRepository.save(settings);
        return saved;
    }

    private User loadUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("No user with id=" + userId));
    }

    /**
     * @param userId id of the authenticated user
     * @return the user as returned to the client
     * @throws UserNotFoundException if the user no longer exists
     */
    public UserResponse getUser(Long userId) {
        User user = loadUser(userId);
        return userMapper.toResponse(user);
    }

    private void verifyPassword(User user, String rawPassword) {
        if(!passwordEncoder.matches(rawPassword, user.getPasswordHashed())) {
            throw new InvalidPasswordException("Password confirmation failed for userId=" + user.getId());
        }
    }

    /**
     * Deletes the user and, through {@code ON DELETE CASCADE}, everything the user owns.
     *
     * <p>The references between owned rows are {@code DEFERRABLE}; checked immediately they fire
     * while the cascade has only removed part of the rows. Deferring them to commit lets the
     * cascade finish first, and a reference from a row that survives still fails at commit.
     * @param userId id of the authenticated user
     * @param req the password confirming the deletion
     * @throws UserNotFoundException if the user no longer exists
     * @throws InvalidPasswordException if the password does not match
     */
    public void deleteUser(Long userId, UserDeleteRequest req) {
        User user = loadUser(userId);
        verifyPassword(user, req.password());
        entityManager.createNativeQuery("SET CONSTRAINTS ALL DEFERRED").executeUpdate();
        userRepository.delete(user);
        log.info("User deleted. userId={}", userId);
    }

    public UserResponse updateUser(Long userId, UserUpdateRequest req) {
        User user = loadUser(userId);
        verifyPassword(user, req.currentPassword());
        if(!req.username().equalsIgnoreCase(user.getUsername()) && isUsernameTaken(req.username())) {
            throw new UsernameAlreadyTakenException("Username already taken!");
        }
        String email = req.email() == null || req.email().isBlank() ? null : req.email();
        if(email != null && !email.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new EmailAlreadyExistsException("User with this email already registered!");
        }
        user.setUsername(req.username());
        user.setEmail(email);
        log.info("User updated. userId={}", userId);
        return userMapper.toResponse(user);
    }

    /**
     * Changes the password and ends every session: refresh tokens issued before now are rejected from here on.
     * The caller gets a fresh token pair of a new session, so the device that made the change stays logged in.
     *
     * <p>JWT issue times have second precision, so the cut is truncated to seconds as well. Otherwise the new
     * refresh token, issued in the same second, would count as older than the cut.
     */
    public TokenPairResponse updatePassword(Long userId, PasswordUpdateRequest req) {
        User user = loadUser(userId);
        verifyPassword(user, req.currentPassword());
        if(req.newPassword().equals(req.currentPassword())) {
            throw new PasswordUnchangedException("New password equals the current one for userId=" + userId);
        }
        user.setPasswordHashed(passwordEncoder.encode(req.newPassword()));
        user.setTokensValidAfter(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        log.info("Password updated, other sessions ended. userId={}", userId);
        return new TokenPairResponse(
                jwtService.generateAccessToken(userId.toString(), user.getRole().getName()),
                jwtService.generateRefreshToken(userId.toString(), UUID.randomUUID()));
    }

    /**
     * Ends every session like a password change does, without changing the password. The caller gets a fresh
     * token pair of a new session and stays logged in.
     * @throws UserNotFoundException if the user no longer exists
     */
    public TokenPairResponse logoutOtherSessions(Long userId) {
        User user = loadUser(userId);
        user.setTokensValidAfter(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        log.info("Other sessions ended. userId={}", userId);
        return new TokenPairResponse(
                jwtService.generateAccessToken(userId.toString(), user.getRole().getName()),
                jwtService.generateRefreshToken(userId.toString(), UUID.randomUUID()));
    }

    public UserSettingsResponse getUserSettings(Long userId) {
        UserSettings settings = userSettingsRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("No user settings found for userId=" + userId));
        UserSettingsResponse response = userMapper.toSettingsResponse(settings);
        return response;
    }

    public UserSettingsResponse updateUserSettings(Long userId, UserSettingsUpdateRequest req) {
        UserSettings settings = userSettingsRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("No user settings found for userId=" + userId));
        settings.setWeightUnit(req.weightUnit());
        settings.setDistanceUnit(req.distanceUnit());
        settings.setTimeZone(req.timeZone());
        settings.setLanguage(req.language());
        settings.setEnglishExerciseNames(req.englishExerciseNames());
        log.info("User settings updated. userId={}", userId);
        return userMapper.toSettingsResponse(settings);
    }
}
