package de.phil.fitness.backend.analytics.repository;

import java.time.Instant;

public interface CalendarEntry {
    Long getWorkoutId();
    Instant getStartedAt();
}
