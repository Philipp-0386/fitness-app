package de.phil.fitness.backend.invite.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import de.phil.fitness.backend.invite.model.InviteCode;
import jakarta.persistence.LockModeType;

public interface InviteCodeRepository extends JpaRepository<InviteCode, Long> {
    boolean existsByCode(String code);

    /**
     * Loads an invite and locks its row until the transaction ends, so two sign-ups cannot take the last use.
     * @param code Normalized code.
     * @return The invite, empty if no invite has this code.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<InviteCode> findWithLockByCode(String code);

    /**
     * Returns all invites with their uses and users, newest first.
     * @return List of all invites.
     */
    @EntityGraph(attributePaths = {"uses", "uses.user"})
    List<InviteCode> findAllByOrderByCreatedAtDesc();
}
