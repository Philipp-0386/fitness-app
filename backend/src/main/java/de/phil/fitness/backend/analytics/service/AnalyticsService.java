package de.phil.fitness.backend.analytics.service;

import de.phil.fitness.backend.analytics.dto.WorkoutActivityResponse;
import de.phil.fitness.backend.analytics.repository.AnalyticsRepository;
import de.phil.fitness.backend.user.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
public class AnalyticsService {
    private final AnalyticsRepository analyticsRepository;
    private final UserService userService;

    public AnalyticsService(AnalyticsRepository analyticsRepository, UserService userService) {
        this.analyticsRepository = analyticsRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public WorkoutActivityResponse findWorkoutActivity(Long userId) {
        ZoneId zone = ZoneId.of(userService.getUserSettings(userId).timeZone());
        LocalDate today = LocalDate.now(zone);
        LocalDate from = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).minusWeeks(3);

        List<LocalDate> days = analyticsRepository.findCompletedStartTimes(userId, from.atStartOfDay(zone).toInstant())
                .stream()
                .map(startedAt -> startedAt.atZone(zone).toLocalDate())
                .distinct()
                .toList();

        return new WorkoutActivityResponse(from, today, days);
    }
}
