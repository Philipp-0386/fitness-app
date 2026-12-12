package de.phil.fitness.backend.invite.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;

/**
 * Invite created by the admin. Valid while it has free uses and has not expired.
 */
@Entity
@Table(name = "INVITE_CODE")
@Getter
public class InviteCode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "CODE", nullable = false, unique = true, length = 16)
    private String code;

    @Column(name = "LABEL", length = 64)
    private String label;

    @Column(name = "MAX_USES", nullable = false)
    private int maxUses;

    @Column(name = "EXPIRES_AT", nullable = false)
    private Instant expiresAt;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "inviteCode")
    @OrderBy("usedAt ASC")
    private List<InviteCodeUse> uses = new ArrayList<>();

    protected InviteCode() {

    }

    public InviteCode(String code, String label, int maxUses, Instant expiresAt) {
        this.code = code;
        this.label = label;
        this.maxUses = maxUses;
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
    }
}
