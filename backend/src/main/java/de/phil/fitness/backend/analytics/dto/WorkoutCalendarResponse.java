package de.phil.fitness.backend.analytics.dto;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

/**
 * Days of a month with a completed workout in the user's time zone.
 * @param month Month the days belong to.
 * @param today Current date of the user, days after it lie in the future.
 * @param days Days with at least one completed workout, each day once, oldest first.
 */
public record WorkoutCalendarResponse(
        YearMonth month,
        LocalDate today,
        List<ActivityEntry> days
) {}
