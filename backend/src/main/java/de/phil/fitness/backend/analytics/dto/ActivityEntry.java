package de.phil.fitness.backend.analytics.dto;

import java.time.LocalDate;

/**
 * A day with at least one completed workout.
 * @param date Day the workout was started on, in the user's time zone.
 * @param workoutId Id of the workout, the last started one if the day has several.
 */
public record ActivityEntry(
        LocalDate date,
        Long workoutId
) {}
