package de.phil.fitness.backend.analytics.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * Days with a completed workout in the user's time zone.
 * @param from Monday three weeks before the current week, first day of the range.
 * @param today Current date of the user, days after it lie in the future.
 * @param days Dates with at least one completed workout, oldest first.
 */
public record WorkoutActivityResponse(
        LocalDate from,
        LocalDate today,
        List<LocalDate> days
) {}
