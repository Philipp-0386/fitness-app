package de.phil.fitness.backend.invite.model;

import java.time.Instant;

import de.phil.fitness.backend.user.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;

/**
 * One sign-up through an invite. The user becomes {@code null} when the account is deleted, the use still counts.
 */
@Entity
@Table(name = "USERDATA_INVITE_CODE")
@Getter
public class InviteCodeUse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "INVITE_CODE_ID", nullable = false)
    private InviteCode inviteCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID")
    private User user;

    @Column(name = "USED_AT", nullable = false)
    private Instant usedAt;

    protected InviteCodeUse() {

    }

    public InviteCodeUse(InviteCode inviteCode, User user, Instant usedAt) {
        this.inviteCode = inviteCode;
        this.user = user;
        this.usedAt = usedAt;
    }
}
