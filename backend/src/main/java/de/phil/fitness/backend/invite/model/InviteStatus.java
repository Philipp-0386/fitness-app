package de.phil.fitness.backend.invite.model;

/**
 * Derived state of an invite. Only {@code OPEN} invites can be used to sign up.
 */
public enum InviteStatus {
    OPEN,
    USED_UP,
    EXPIRED
}
