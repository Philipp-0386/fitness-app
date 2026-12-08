package de.phil.fitness.backend.auth.session;

import java.time.Instant;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;


public interface RevokedSessionRepository extends JpaRepository<RevokedSession, UUID> {
    void deleteByExpiresAtBefore(Instant now);
}
