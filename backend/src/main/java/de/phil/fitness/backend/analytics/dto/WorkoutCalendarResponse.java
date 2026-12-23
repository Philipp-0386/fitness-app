package de.phil.fitness.backend.analytics.dto;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

public record WorkoutCalendarResponse(
        YearMonth month,
        LocalDate today,
        List<ActivityEntry> days
) {}
