package de.phil.fitness.backend.analytics.service;

import de.phil.fitness.backend.analytics.dto.ActivityEntry;
import de.phil.fitness.backend.analytics.dto.WorkoutActivityResponse;
import de.phil.fitness.backend.analytics.dto.WorkoutCalendarResponse;
import de.phil.fitness.backend.analytics.repository.AnalyticsRepository;
import de.phil.fitness.backend.analytics.repository.CalendarEntry;
import de.phil.fitness.backend.user.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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

        //rows are sorted oldest first, so the last workout of a day replaces the earlier ones
        Map<LocalDate, Long> workoutIdByDay = new LinkedHashMap<>();
        for (CalendarEntry entry : analyticsRepository.findCompletedByStartTimes(
                userId,
                from.atStartOfDay(zone).toInstant(),
                from.plusWeeks(4).atStartOfDay(zone).toInstant())) {
            workoutIdByDay.put(entry.getStartedAt().atZone(zone).toLocalDate(), entry.getWorkoutId());
        }

        List<ActivityEntry> days = workoutIdByDay.entrySet().stream()
                .map(day -> new ActivityEntry(day.getKey(), day.getValue()))
                .toList();

        return new WorkoutActivityResponse(from, today, days);
    }

    @Transactional(readOnly = true)
    public WorkoutCalendarResponse findWorkoutCalendar(Long userId, YearMonth month) {
        ZoneId zone = ZoneId.of(userService.getUserSettings(userId).timeZone());
        LocalDate today = LocalDate.now(zone);
        YearMonth timeframe = month != null ? month : YearMonth.from(today);

        Instant from = timeframe.atDay(1).atStartOfDay(zone).toInstant();
        Instant to = timeframe.plusMonths(1).atDay(1).atStartOfDay(zone).toInstant();

        Map<LocalDate, Long> workoutIdByDay = new LinkedHashMap<>();
        for (CalendarEntry entry : analyticsRepository.findCompletedByStartTimes(userId, from, to)) {
            workoutIdByDay.put(entry.getStartedAt().atZone(zone).toLocalDate(), entry.getWorkoutId());
        }

        List<ActivityEntry> days = workoutIdByDay.entrySet().stream()
                .map(day -> new ActivityEntry(day.getKey(), day.getValue()))
                .toList();

        return new WorkoutCalendarResponse(timeframe, today, days);
    }
}
