package de.phil.fitness.backend.invite.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import de.phil.fitness.backend.invite.model.InviteCodeUse;

public interface InviteCodeUseRepository extends JpaRepository<InviteCodeUse, Long> {
}
