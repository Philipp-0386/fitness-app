package de.phil.fitness.backend.program.repository;

import java.time.Instant;

/**
 * Projection of {@link ProgramRepository#findNewestWorkoutPosition} and {@link ProgramRepository#findManualPosition}:
 * a day of a program and the time it was trained or set by hand.
 */
public interface ProgramPosition {
    Long getDayId();

    Instant getSetAt();
}
